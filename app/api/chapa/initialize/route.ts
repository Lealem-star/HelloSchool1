import { NextResponse } from 'next/server'
import { promises as dns } from 'dns'
import { getCurrentStudent } from '@/lib/student-auth'
import prisma from '@/lib/prisma'
import { DIGITAL_CATALOG } from '@/lib/digital-catalog'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function hasValidMx(domain: string): Promise<boolean> {
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2000)),
    ])
    return Array.isArray(records) && records.length > 0
  } catch (err: any) {
    // Only treat definite DNS failures as invalid; let Chapa verify on transient timeouts
    if (err?.code === 'ENOTFOUND' || err?.code === 'ENODATA' || err?.code === 'ESERVFAIL') {
      return false
    }
    return true
  }
}

async function resolveChapaEmail(
  rawEmail: string | null | undefined,
  fallbackEmail: string
): Promise<string> {
  const candidate = (rawEmail || '').trim().toLowerCase()
  if (!EMAIL_RE.test(candidate) || candidate.endsWith('.et')) {
    return fallbackEmail
  }
  const domain = candidate.split('@')[1]
  if (!domain || !(await hasValidMx(domain))) {
    return fallbackEmail
  }
  return candidate
}

function sanitizeEthiopianPhone(phoneInput?: string | null): string {
  if (!phoneInput) return '0911000000'
  // Remove non-digit characters
  const digits = phoneInput.replace(/\D/g, '')
  // If user entered an email or fewer than 9 digits
  if (!digits || digits.length < 9) {
    return '0911000000'
  }
  // If 12 digits starting with 2519 or 2517 -> convert to 09... or 07...
  if (digits.startsWith('251') && digits.length === 12) {
    return '0' + digits.slice(3)
  }
  // If 9 digits starting with 9 or 7 -> convert to 09... or 07...
  if ((digits.startsWith('9') || digits.startsWith('7')) && digits.length === 9) {
    return '0' + digits
  }
  // If 10 digits starting with 09 or 07
  if (digits.length === 10 && (digits.startsWith('09') || digits.startsWith('07'))) {
    return digits
  }
  // Default to valid format
  return '0911000000'
}

export async function POST(request: Request) {
  try {
    const student = await getCurrentStudent()

    if (!student) {
      return NextResponse.json(
        { error: 'Please sign in or create an account to enroll' },
        { status: 401 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const { resourceId } = body
    if (!resourceId) {
      return NextResponse.json({ error: 'Resource ID is required' }, { status: 400 })
    }

    // 1. Resolve resource details
    let dbResource: any = null
    try {
      dbResource = await (prisma as any).libraryResource.findUnique({
        where: { id: resourceId },
      })
    } catch {}

    const catalogItem = DIGITAL_CATALOG[resourceId]
    const title = dbResource?.title || catalogItem?.title || 'Hello Tech Course'
    const amount = typeof body.amount === 'number' && body.amount >= 0
      ? body.amount
      : (typeof dbResource?.priceETB === 'number'
          ? dbResource.priceETB
          : (catalogItem?.priceETB || 0))

    // Free resources can be unlocked directly without Chapa gateway
    if (amount === 0) {
      const freeTx = `FREE-${Date.now().toString(36).toUpperCase()}`
      let savedPurchase: any = null
      try {
        savedPurchase = await (prisma as any).digitalPurchase.upsert({
          where: {
            studentId_resourceId: {
              studentId: student.id,
              resourceId,
            },
          },
          update: { status: 'Active', updatedAt: new Date() },
          create: {
            studentId: student.id,
            resourceId,
            resourceType: (dbResource?.format || '').toLowerCase().includes('video') ? 'video_course' : 'manual',
            title,
            amount: 0,
            paymentMethod: 'free_grant',
            transactionRef: freeTx,
            status: 'Active',
            progress: 0,
            completedLessons: JSON.stringify([]),
          },
        })
      } catch (err) {
        console.warn('DigitalPurchase upsert warning:', err)
      }

      return NextResponse.json({
        success: true,
        isFree: true,
        purchase: savedPurchase || {
          id: `DP-${Date.now()}`,
          studentId: student.id,
          resourceId,
          resourceType: (dbResource?.format || '').toLowerCase().includes('video') ? 'video_course' : 'manual',
          title,
          amount: 0,
          paymentMethod: 'Free Enrollment',
          transactionRef: freeTx,
          status: 'Active',
          progress: 0,
          createdAt: new Date().toISOString(),
        },
        message: 'Free resource unlocked successfully!',
      })
    }

    const chapaSecret = process.env.CHAPA_SECRET_KEY
    if (!chapaSecret) {
      return NextResponse.json(
        { error: 'Chapa payment gateway secret key is missing in .env' },
        { status: 500 }
      )
    }

    // Unique transaction reference
    const cleanId = resourceId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)
    const tx_ref = `HT-${cleanId}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

    // Ensure valid, DNS-deliverable email for Chapa validation
    const cleanPhoneForEmail = (body.phone || student.phone || '').replace(/\D/g, '')
    const fallbackId = (student.studentId || 'tech').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
    const fallbackEmail = `student_${cleanPhoneForEmail || fallbackId}@gmail.com`
    let email = await resolveChapaEmail(
      body.email || student.personalEmail || student.institutionalEmail,
      fallbackEmail
    )

    const [first, ...rest] = (body.fullName || student.fullName || 'Trainee Student').trim().split(/\s+/)
    const rawFirst = (first || 'Student').replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 30)
    const rawLast = (rest.join(' ') || 'Trainee').replace(/[^a-zA-Z0-9\-_ ]/g, '').slice(0, 30)
    const firstName = rawFirst || 'Student'
    const lastName = rawLast || 'Trainee'

    const phone_number = sanitizeEthiopianPhone(body.phone || student.phone)
    const origin = request.headers.get('origin') || process.env.NEXTAUTH_URL || 'http://localhost:3000'

    // Sanitize customization title and description to strictly follow Chapa API specifications:
    // Only letters, numbers, hyphens, underscores, spaces, and dots are permitted.
    const cleanCustomizationTitle = 'HelloTechnology'
    const cleanCustomizationDescription = (title || 'Course Enrollment')
      .replace(/&/g, 'and')
      .replace(/[^a-zA-Z0-9\-_ .]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 50) || 'Course Enrollment'

    const callChapaInit = async (targetEmail: string) => {
      const payload = {
        amount: amount.toString(),
        currency: 'ETB',
        email: targetEmail,
        first_name: firstName,
        last_name: lastName,
        phone_number,
        tx_ref,
        callback_url: `${origin}/api/chapa/callback`,
        return_url: `${origin}/api/chapa/verify?tx_ref=${tx_ref}&resourceId=${encodeURIComponent(resourceId)}`,
        customization: {
          title: cleanCustomizationTitle,
          description: cleanCustomizationDescription,
        },
      }
      const res = await fetch('https://api.chapa.co/v1/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${chapaSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      return { payload, json }
    }

    // Call Chapa's official Transaction Initialize endpoint (retry with fallback email if Chapa rejects email)
    let { payload: chapaPayload, json: chapaResult } = await callChapaInit(email)
    if (
      (chapaResult.status !== 'success' || !chapaResult.data?.checkout_url) &&
      email !== fallbackEmail &&
      typeof chapaResult.message === 'object' &&
      chapaResult.message !== null &&
      'email' in chapaResult.message
    ) {
      email = fallbackEmail
      ;({ payload: chapaPayload, json: chapaResult } = await callChapaInit(email))
    }

    if (chapaResult.status !== 'success' || !chapaResult.data?.checkout_url) {
      let errMsg = 'Chapa initialization failed'
      if (typeof chapaResult.message === 'string') {
        errMsg = chapaResult.message
      } else if (typeof chapaResult.message === 'object' && chapaResult.message !== null) {
        const values = Object.values(chapaResult.message).flat()
        errMsg = values.join(', ') || JSON.stringify(chapaResult.message)
      }
      console.error('Chapa init failure:', chapaResult, 'Payload:', chapaPayload)
      return NextResponse.json({ error: errMsg }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      checkout_url: chapaResult.data.checkout_url,
      tx_ref,
      amount,
      title,
      student: {
        fullName: student.fullName,
        email,
        phone: phone_number,
      },
    })
  } catch (error: any) {
    console.error('Chapa initialization server error:', error)
    return NextResponse.json(
      { error: 'Payment gateway initialization failed: ' + (error.message || 'Unknown error') },
      { status: 500 }
    )
  }
}
