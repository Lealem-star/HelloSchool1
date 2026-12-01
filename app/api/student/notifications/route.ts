import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student-auth'

export const dynamic = 'force-dynamic'

export interface StudentNotificationItem {
  id: string
  type: 'certificate' | 'course_unlocked' | 'progress' | 'registration_approved' | 'registration_pending' | 'announcement' | 'promotion'
  title: string
  titleEn: string
  desc: string
  descEn: string
  time: string
  timestamp: number
  unread: boolean
  link: string
}

function formatRelativeTime(date: Date): { am: string; en: string } {
  const now = Date.now()
  const diffMs = now - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) {
    return { am: 'አሁን', en: 'Just now' }
  }
  if (diffMin < 60) {
    return { am: `ከ${diffMin} ደቂቃ በፊት`, en: `${diffMin}m ago` }
  }
  if (diffHour < 24) {
    return { am: `ከ${diffHour} ሰዓት በፊት`, en: `${diffHour}h ago` }
  }
  if (diffDay === 1) {
    return { am: 'ትላንት', en: 'Yesterday' }
  }
  return { am: `ከ${diffDay} ቀን በፊት`, en: `${diffDay}d ago` }
}

export async function GET() {
  try {
    const student = await getCurrentStudent()
    const notifications: StudentNotificationItem[] = []

    // 1. If student is authenticated, generate dynamic personal alerts
    if (student) {
      // (a) Digital Purchases & Certificate Notifications
      let purchases: any[] = []
      try {
        purchases = await (prisma as any).digitalPurchase.findMany({
          where: { studentId: student.id },
          orderBy: { updatedAt: 'desc' },
        })
      } catch {}

      for (const p of purchases) {
        const isVideo = (p.resourceType || '').includes('video')
        const progress = typeof p.progress === 'number' ? p.progress : 0
        const isFinished = progress >= 100 || p.status === 'Completed'
        const updatedDate = p.updatedAt ? new Date(p.updatedAt) : new Date(p.createdAt || Date.now())
        const relTime = formatRelativeTime(updatedDate)

        // 1. Certificate Notification (Only for completed courses, not books)
        if (isVideo && isFinished) {
          notifications.push({
            id: `cert-${p.id}`,
            type: 'certificate',
            title: '🏆 የሰርተፊኬት ዝግጁ ማሳሰቢያ!',
            titleEn: '🏆 Accredited Certificate Ready!',
            desc: `እንኳን ደስ አለዎት! የ"${p.title}" ስልጠናን በ100% ስላጠናቀቁ ይፋዊ ሰርተፊኬትዎ ዝግጁ ነው። በAchievements ገጽ ላይ ማውረድ ይችላሉ።`,
            descEn: `Congratulations! You completed 100% of "${p.title}". Your official accredited certificate is ready to download.`,
            time: relTime.en,
            timestamp: updatedDate.getTime(),
            unread: true,
            link: '/achievements',
          })
        } else if (isVideo && progress > 0 && progress < 100) {
          // 2. Learning Progress Milestone
          notifications.push({
            id: `prog-${p.id}-${Math.floor(progress / 25) * 25}`,
            type: 'progress',
            title: `📖 ስልጠናዎን ይቀጥሉ (${progress}%)`,
            titleEn: `📖 Continue Learning (${progress}%)`,
            desc: `በ"${p.title}" ላይ ${progress}% ደርሰዋል። የቀሩትን ክፍሎች አጠናቀው ሰርተፊኬትዎን ያግኙ።`,
            descEn: `You are ${progress}% through "${p.title}". Complete the remaining practical lessons to earn your certificate.`,
            time: relTime.en,
            timestamp: updatedDate.getTime(),
            unread: true,
            link: '/learn',
          })
        }

        // 3. Purchase / Access Unlock Confirmation
        const createdDate = p.createdAt ? new Date(p.createdAt) : updatedDate
        const createRelTime = formatRelativeTime(createdDate)
        notifications.push({
          id: `purch-${p.id}`,
          type: 'course_unlocked',
          title: '🎉 ስልጠናዎ ሙሉ በሙሉ ተከፍቷል',
          titleEn: '🎉 Course Enrollment Active',
          desc: `የ"${p.title}" ስልጠና በ24/7 የህይወት ዘመን መዳረሻ ገቢር ሆኗል። አሁኑኑ ማየት መጀመር ይችላሉ።`,
          descEn: `Full 24/7 lifetime access to "${p.title}" is active. Start streaming lessons and practical labs.`,
          time: createRelTime.en,
          timestamp: createdDate.getTime(),
          unread: true,
          link: '/learn',
        })
      }

      // (b) Physical Registrations & TVET Cohort Alerts
      let registrations: any[] = []
      try {
        registrations = await (prisma as any).registration.findMany({
          where: {
            OR: [
              { studentId: student.id },
              { institutionalEmail: student.institutionalEmail },
              { phone: student.phone },
            ],
          },
          include: { batch: true },
          orderBy: { createdAt: 'desc' },
        })
      } catch {}

      for (const reg of registrations) {
        const regDate = reg.approvedAt ? new Date(reg.approvedAt) : new Date(reg.createdAt)
        const relTime = formatRelativeTime(regDate)
        const isApproved = reg.status === 'Approved' || reg.status === 'Enrolled'

        if (isApproved) {
          notifications.push({
            id: `reg-${reg.id}`,
            type: 'registration_approved',
            title: '✅ የተግባር ስልጠና ምዝገባዎ ጸድቋል!',
            titleEn: '✅ Practical Training Registration Confirmed!',
            desc: `ለ"${reg.courseTitle}" የተመዘገቡት ምዝገባ (#${reg.registrationNumber}) ጸድቋል። ${reg.batch?.batchNumber ? `የተመደቡበት ባች፦ ${reg.batch.batchNumber}` : ''}`,
            descEn: `Your practical lab seat for "${reg.courseTitle}" (Reg #${reg.registrationNumber}) is approved. Welcome to Hello Technology Academy!`,
            time: relTime.en,
            timestamp: regDate.getTime(),
            unread: true,
            link: '/student/dashboard?tab=purchase',
          })
        } else {
          notifications.push({
            id: `reg-pending-${reg.id}`,
            type: 'registration_pending',
            title: '📋 የምዝገባ ማረጋገጫ በመጠባበቅ ላይ',
            titleEn: '📋 Registration Under Review',
            desc: `የምዝገባ ቁጥር #${reg.registrationNumber} ለ"${reg.courseTitle}" በካምፓስ አስተዳዳሪ እየተገመገመ ነው።`,
            descEn: `Registration #${reg.registrationNumber} for "${reg.courseTitle}" is being verified by the admissions desk.`,
            time: relTime.en,
            timestamp: regDate.getTime(),
            unread: true,
            link: '/student/dashboard?tab=purchase',
          })
        }
      }
    }

    // 2. Active Academy Cohort Intakes (from Batch table)
    try {
      const openBatches = await (prisma as any).batch.findMany({
        where: { status: 'Open' },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        take: 2,
      })

      for (const b of openBatches) {
        const bDate = b.createdAt ? new Date(b.createdAt) : new Date()
        notifications.push({
          id: `batch-${b.id}`,
          type: 'announcement',
          title: `🚀 ${b.batchNumber} የተግባር ስልጠና ምዝገባ ክፍት ነው`,
          titleEn: `🚀 ${b.batchNumber} TVET Cohort Enrolling Now`,
          desc: `${b.title}። በባህር ዳር ካምፓስ የጠዋት እና የማታ የተግባር ላብራቶሪ ምዝገባ ክፍት ነው።`,
          descEn: `${b.title}. Morning and evening practical workshop cohorts are enrolling at Bahir Dar campus.`,
          time: formatRelativeTime(bDate).en,
          timestamp: bDate.getTime(),
          unread: true,
          link: '/register',
        })
      }
    } catch {}

    // 3. Fallback General Promotional & Welcome Announcement
    notifications.push({
      id: 'promo-welcome-bonus',
      type: 'promotion',
      title: '🎉 2+1 በነፃ ልዩ ማበረታቻ!',
      titleEn: '🎉 Special Promotion: 2+1 Free!',
      desc: 'ከሁለት ስልጠናዎች በላይ ለሚመዘገቡ አንድ ሙሉ ስልጠና በነፃ ተጨምሯል።',
      descEn: 'Register for 2+ courses and receive 1 practical masterclass completely free this month.',
      time: '1h ago',
      timestamp: Date.now() - 3600000,
      unread: true,
      link: '/#courses',
    })

    // Sort notifications newest first
    notifications.sort((a, b) => b.timestamp - a.timestamp)

    return NextResponse.json({
      success: true,
      studentId: student?.id || null,
      notifications,
      totalCount: notifications.length,
    })
  } catch (error: any) {
    console.error('Failed to get notifications:', error)
    return NextResponse.json(
      {
        success: false,
        notifications: [
          {
            id: 'promo-welcome-bonus',
            type: 'promotion',
            title: '🎉 2+1 በነፃ ልዩ ማበረታቻ!',
            titleEn: '🎉 Special Promotion: 2+1 Free!',
            desc: 'ከሁለት ስልጠናዎች በላይ ለሚመዘገቡ አንድ ስልጠና በነፃ ተጨምሯል።',
            descEn: 'Register for 2+ courses and get 1 completely free this month.',
            time: '1h ago',
            timestamp: Date.now(),
            unread: true,
            link: '/#courses',
          },
        ],
      },
      { status: 200 }
    )
  }
}

