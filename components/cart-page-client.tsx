'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  CreditCard,
  Clock,
  Info,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Tag,
  Phone,
  ShoppingBag,
  ArrowLeft,
  User,
  AlertTriangle,
  XCircle,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header, Footer } from '@/components/site'
import { useLanguage } from '@/components/language-provider'
import type { PublicLibraryItem } from '@/lib/content'

interface CartPageClientProps {
  initialResources: PublicLibraryItem[]
}

export function CartPageClient({ initialResources }: CartPageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { language } = useLanguage()
  const isAm = language === 'am'

  const courseParam = searchParams.get('course') || searchParams.get('id')

  // Student auth state
  const [student, setStudent] = useState<any>(null)
  const [loadingStudent, setLoadingStudent] = useState(true)

  // Selected resource in cart
  const [cartResource, setCartResource] = useState<PublicLibraryItem | null>(null)
  const [isRemoved, setIsRemoved] = useState(false)

  // Discount code state
  const [showDiscountInput, setShowDiscountInput] = useState(false)
  const [discountCode, setDiscountCode] = useState('')
  const [discountApplied, setDiscountApplied] = useState(false)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [discountError, setDiscountError] = useState<string | null>(null)

  // Countdown timer (e.g. 08h : 11m : 28s matching screenshot)
  const [timeLeft, setTimeLeft] = useState({ hours: 8, minutes: 11, seconds: 28 })

  // Chapa Hosted Checkout Redirect State
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  // Payment Feedback (Success, Failed/Low Balance, Pending) from return_url
  const paymentStatus = searchParams.get('payment') // 'failed' | 'pending' | 'success'
  const failureReason = searchParams.get('reason') // 'insufficient_balance' | 'cancelled' | 'timeout' | 'bank_error' | 'failed'
  const paymentMessage = searchParams.get('message')
  const txRefParam = searchParams.get('tx_ref')

  const [paymentNotice, setPaymentNotice] = useState<{
    status: 'failed' | 'pending' | 'success'
    reason?: string
    message?: string
    txRef?: string
  } | null>(() => {
    if (paymentStatus === 'failed' || paymentStatus === 'pending' || paymentStatus === 'success') {
      return {
        status: paymentStatus,
        reason: failureReason || undefined,
        message: paymentMessage || undefined,
        txRef: txRefParam || undefined,
      }
    }
    return null
  })
  const [verifyingPending, setVerifyingPending] = useState(false)

  const handleCheckPendingStatus = async () => {
    if (!paymentNotice?.txRef) return
    setVerifyingPending(true)
    try {
      const res = await fetch('/api/chapa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tx_ref: paymentNotice.txRef,
          resourceId: cartResource?.id,
        }),
      })
      const data = await res.json()
      if (data.success) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('notifications-updated'))
        }
        router.push(
          `/student/dashboard?payment=success&enrolled=${encodeURIComponent(cartResource?.id || '')}&tx_ref=${encodeURIComponent(paymentNotice.txRef)}`
        )
      } else if (data.pending) {
        setPaymentNotice({
          status: 'pending',
          reason: 'pending',
          message: isAm
            ? 'ክፍያው አሁንም በመጠባበቅ ላይ ነው። እባክዎ በስልክዎ ላይ ሚስጥር ቁጥርዎን ያስገቡ።'
            : 'Payment is still awaiting mobile PIN authorization. Please approve on your phone and try again.',
          txRef: paymentNotice.txRef,
        })
      } else {
        setPaymentNotice({
          status: 'failed',
          reason: data.reason || 'failed',
          message: data.error || (isAm ? 'ክፍያው አልተሳካም። እባክዎ እንደገና ይሞክሩ።' : 'Payment was not completed. Please try again.'),
          txRef: paymentNotice.txRef,
        })
      }
    } catch {
      setPaymentNotice({
        status: 'failed',
        reason: 'failed',
        message: isAm ? 'የክፍያ ማረጋገጫ ስህተት አጋጥሟል።' : 'Could not check payment status. Please try again.',
        txRef: paymentNotice.txRef,
      })
    } finally {
      setVerifyingPending(false)
    }
  }

  // Direct checkout handler (free enrollment or redirect to Chapa hosted checkout)
  const handlePayNow = async () => {
    if (!cartResource) return
    setIsRedirecting(true)
    setCheckoutError(null)

    // 1. Require student login before payment or free enrollment
    if (!student) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('hellotvet_cart_course', cartResource.id)
        localStorage.setItem('hellotvet_pending_redirect', `/cart?course=${cartResource.id}`)
      }
      router.push(
        `/student/login?redirect=${encodeURIComponent(`/cart?course=${cartResource.id}`)}&course=${encodeURIComponent(cartResource.id)}`
      )
      return
    }

    // 2. Free Course: Direct instant unlock without Chapa
    if (finalPrice === 0) {
      try {
        const res = await fetch('/api/chapa/initialize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resourceId: cartResource.id,
            amount: 0,
          }),
        })
        const data = await res.json()
        if (data.success || data.isFree) {
          if (typeof window !== 'undefined') {
            try {
              const newPurchase = data.purchase || {
                id: `DP-${Date.now()}`,
                studentId: student?.id,
                resourceId: cartResource.id,
                resourceType: isVideo ? 'video_course' : 'manual',
                title: cartResource.title,
                amount: 0,
                paymentMethod: 'Free Enrollment',
                status: 'Active',
                progress: 0,
                thumbnailUrl: cartResource.thumbnailUrl,
                createdAt: new Date().toISOString(),
              }
              const existing = JSON.parse(localStorage.getItem('hellotvet_student_purchases') || '[]')
              const filtered = existing.filter((p: any) => p.resourceId !== cartResource.id)
              filtered.unshift(newPurchase)
              localStorage.setItem('hellotvet_student_purchases', JSON.stringify(filtered))
            } catch {}
            localStorage.removeItem('hellotvet_cart_course')
            localStorage.removeItem('hellotvet_pending_redirect')
            window.dispatchEvent(new Event('notifications-updated'))
          }
          router.push(`/student/dashboard?enrolled=${cartResource.id}`)
          return
        } else {
          throw new Error(data.error || 'Failed to enroll free course')
        }
      } catch (err: any) {
        setCheckoutError(err.message || 'Free enrollment error. Please try again.')
        setIsRedirecting(false)
        return
      }
    }

    // 3. Paid Course: Initialize Chapa payment
    try {
      const res = await fetch('/api/chapa/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: cartResource.id,
          amount: finalPrice,
          phone: student?.phone || '',
          email: student?.personalEmail || student?.institutionalEmail || '',
          fullName: student?.fullName || '',
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.checkout_url) {
        throw new Error(data.error || 'Failed to initialize Chapa gateway')
      }

      // Redirect directly to Chapa's official hosted checkout page
      window.location.href = data.checkout_url
    } catch (err: any) {
      setCheckoutError(err.message || 'Payment gateway connection error. Please try again.')
      setIsRedirecting(false)
    }
  }

  // Fetch Student & Check Auth
  useEffect(() => {
    let isMounted = true
    fetch('/api/student/me')
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return
        if (data.student) {
          setStudent(data.student)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingStudent(false)
      })

    return () => {
      isMounted = false
    }
  }, [router])

  // Resolve cart item
  useEffect(() => {
    let selectedId = courseParam
    if (!selectedId && typeof window !== 'undefined') {
      selectedId = localStorage.getItem('hellotvet_cart_course')
    }

    if (selectedId) {
      const found = initialResources.find((r) => r.id === selectedId)
      if (found) {
        setCartResource(found)
        setIsRemoved(false)
        if (typeof window !== 'undefined') {
          localStorage.setItem('hellotvet_cart_course', found.id)
        }
        return
      }
    }

    // If no course explicitly selected or in storage, cart is empty
    setCartResource(null)
  }, [courseParam, initialResources])

  // Live countdown timer ticking down
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        }
        if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        }
        if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 }
        }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Apply Coupon / Discount Code
  const handleApplyDiscount = (e: React.FormEvent) => {
    e.preventDefault()
    setDiscountError(null)

    const code = discountCode.trim().toUpperCase()
    if (!code) return

    // Valid sample discount codes
    if (code === 'WELCOME10' || code === 'HELLO2026' || code === 'CHAPA50') {
      const original = cartResource?.priceETB || 0
      const discount = Math.round(original * 0.1) // 10% discount
      setDiscountAmount(discount)
      setDiscountApplied(true)
    } else {
      setDiscountError(isAm ? 'ልክ ያልሆነ የቅናሽ ኮድ' : 'Invalid discount or affiliate code')
    }
  }

  const handleRemove = () => {
    setIsRemoved(true)
    setCartResource(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hellotvet_cart_course')
      localStorage.removeItem('hellotvet_cart')
      localStorage.removeItem('hellotvet_pending_redirect')
      window.dispatchEvent(new Event('cart-updated'))
      window.dispatchEvent(new Event('storage'))
    }
    router.replace('/cart')
  }

  const basePrice = cartResource?.priceETB || 0
  const finalPrice = Math.max(0, basePrice - discountAmount)

  const isVideo =
    cartResource?.format?.toLowerCase().includes('video') ||
    (cartResource?.pages && cartResource?.pages.toLowerCase().includes('hour'))

  // Metadata strings
  let activityCount = isVideo ? '47 Activities' : '18 Chapters'
  if (cartResource?.pages && cartResource.pages.includes('·')) {
    const parts = cartResource.pages.split('·')
    activityCount = parts[1].trim()
  }

  // Format two-digit numbers for countdown
  const fmt = (n: number) => n.toString().padStart(2, '0')

  if (loadingStudent) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-sky-500" />
          <span className="text-sm font-medium">Loading checkout cart...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-foreground flex flex-col justify-between">
      <Header />

      {/* ──── MAIN CART CONTENT (EXACT 2-COLUMN LAYOUT) ──── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* ── PAYMENT STATUS FEEDBACK BANNER ── */}
        {paymentNotice && (
          <div className="mb-8 animate-in fade-in slide-in-from-top-3 duration-300">
            {paymentNotice.status === 'failed' && (
              <div
                className={`rounded-2xl border p-5 sm:p-6 shadow-sm transition-all duration-300 ${
                  paymentNotice.reason === 'insufficient_balance'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-950 dark:text-rose-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`size-11 rounded-full flex items-center justify-center shrink-0 ${
                        paymentNotice.reason === 'insufficient_balance'
                          ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {paymentNotice.reason === 'insufficient_balance' ? (
                        <AlertTriangle className="size-6" />
                      ) : (
                        <XCircle className="size-6" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-base sm:text-lg">
                          {paymentNotice.reason === 'insufficient_balance'
                            ? (isAm ? 'ክፍያው አልተጠናቀቀም፦ በቂ ሂሳብ የለም' : 'Payment Incomplete: Insufficient Balance')
                            : paymentNotice.reason === 'cancelled'
                            ? (isAm ? 'ክፍያው ተሰርዟል (Cancelled)' : 'Payment Cancelled or Declined')
                            : paymentNotice.reason === 'timeout'
                            ? (isAm ? 'የክፍያ ማረጋገጫ ጊዜው አልፏል' : 'Authorization Request Timed Out')
                            : (isAm ? 'ክፍያው አልተሳካም (Payment Unsuccessful)' : 'Payment Unsuccessful')}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            paymentNotice.reason === 'insufficient_balance'
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {paymentNotice.reason === 'insufficient_balance' ? 'Low Balance' : (paymentNotice.reason || 'Failed')}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm opacity-90 leading-relaxed max-w-2xl">
                        {paymentNotice.reason === 'insufficient_balance'
                          ? (isAm
                            ? `በቴሌብር ወይም በባንክ ሂሳብዎ ላይ ይህንን ${cartResource?.priceETB || ''} ብር ክፍያ ለማጠናቀቅ በቂ ገንዘብ የለም። እባክዎ ሂሳብዎን ሞልተው ወይም ሌላ የክፍያ አማራጭ ተጠቅመው ከታች ያለውን "አሁን ይክፈሉ" በመጫን እንደገና ይሞክሩ።`
                            : `Your Telebirr or bank account does not have sufficient balance to complete this transaction (${cartResource?.priceETB || ''} ETB). Please deposit or top up funds to your mobile wallet, then click "Pay Now" below to retry.`)
                          : paymentNotice.reason === 'cancelled'
                          ? (isAm
                            ? 'የክፍያ ማረጋገጫ ጥያቄው በስልክዎ ላይ ተሰርዟል ወይም ውድቅ ተደርጓል። ምንም አይነት ገንዘብ አልተቆረጠም። ዝግጁ ሲሆኑ ከታች ያለውን "አሁን ይክፈሉ" በመጫን እንደገና መሞከር ይችላሉ።'
                            : 'The payment prompt was cancelled or declined on your mobile device. No amount has been deducted. You can click "Pay Now" to retry anytime.')
                          : paymentNotice.reason === 'timeout'
                          ? (isAm
                            ? 'ወደ ስልክዎ የተላከው የክፍያ ማረጋገጫ ጥያቄ በወቅቱ ሚስጥር ቁጥር (PIN) ባለማስገባትዎ ምክንያት ጊዜው አልፏል። እባክዎ እንደገና ለመሞከር "አሁን ይክፈሉ" የሚለውን ይጫኑ።'
                            : 'The payment authorization request timed out before confirmation was received. Please click "Pay Now" to request a fresh prompt.')
                          : (paymentNotice.message ||
                            (isAm
                              ? 'ክፍያውን ማጠናቀቅ አልተቻለም። እባክዎ እንደገና ይሞክሩ ወይም የክፍያ ዘዴዎን ይቀይሩ።'
                              : 'The transaction could not be processed. Please click "Pay Now" to try again.'))}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setPaymentNotice(null)}
                    className="shrink-0 rounded-lg p-1.5 opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5 transition"
                    aria-label="Dismiss message"
                  >
                    <XCircle className="size-5" />
                  </button>
                </div>
              </div>
            )}

            {paymentNotice.status === 'pending' && (
              <div className="rounded-2xl border border-sky-500/40 bg-sky-500/10 p-5 sm:p-6 shadow-sm text-sky-950 dark:text-sky-100">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="size-11 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <Clock className="size-6 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-base sm:text-lg">
                        {isAm ? 'ክፍያው በማረጋገጥ ላይ ነው (Awaiting Confirmation)' : 'Payment Awaiting Mobile Authorization'}
                      </h3>
                      <p className="text-xs sm:text-sm opacity-90 leading-relaxed max-w-2xl">
                        {paymentNotice.message ||
                          (isAm
                            ? 'ክፍያዎ በስልክዎ ላይ ሚስጥር ቁጥር (PIN) እስኪያረጋግጡ ድረስ በመጠባበቅ ላይ ነው። በስልክዎ ላይ ካረጋገጡ በኋላ ኮርሱ ወዲያውኑ እንዲከፈት ከጎን ያለውን "ሁኔታውን አረጋግጥ" ይጫኑ።'
                            : 'We sent an authorization request to your phone. If you already entered your PIN on your mobile device, click "Check Payment Status" to verify and activate your course.')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={handleCheckPendingStatus}
                      disabled={verifyingPending}
                      className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm px-4"
                    >
                      {verifyingPending ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin mr-1.5" />
                          {isAm ? 'በማረጋገጥ ላይ...' : 'Checking...'}
                        </>
                      ) : (
                        <>
                          <RefreshCw className="size-3.5 mr-1.5" />
                          {isAm ? 'ሁኔታውን አረጋግጥ' : 'Check Payment Status'}
                        </>
                      )}
                    </Button>
                    <button
                      onClick={() => setPaymentNotice(null)}
                      className="rounded-lg p-1.5 opacity-60 hover:opacity-100 transition"
                      aria-label="Dismiss message"
                    >
                      <XCircle className="size-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {paymentNotice.status === 'success' && (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 sm:p-6 shadow-sm text-emerald-950 dark:text-emerald-100">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="size-11 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="size-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-base sm:text-lg">
                        {isAm ? '🎉 ክፍያዎ በተሳካ ሁኔታ ተረጋግጧል!' : '🎉 Payment Successful & Course Unlocked!'}
                      </h3>
                      <p className="text-xs sm:text-sm opacity-90 leading-relaxed max-w-2xl">
                        {isAm
                          ? 'እንኳን ደስ አለዎት! ክፍያዎ ተረጋግጦ ትምህርቱ በሙሉ መብት ተከፍቶልዎታል። አሁኑኑ ማየት መጀመር ይችላሉ።'
                          : 'Congratulations! Your transaction has been verified and your course has been activated with 24/7 lifetime access.'}
                        {paymentNotice.txRef && (
                          <span className="block font-mono text-xs opacity-75 mt-1">
                            Ref: {paymentNotice.txRef}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href="/student/dashboard"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 shadow-sm transition"
                    >
                      <User className="size-3.5" />
                      {isAm ? 'ወደ ዳሽቦርድ ሂድ' : 'Go to Dashboard'}
                    </Link>
                    {cartResource && (
                      <Link
                        href={`/library/${cartResource.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/40 hover:bg-emerald-500/10 font-bold text-xs px-4 py-2 transition"
                      >
                        <ArrowRight className="size-3.5" />
                        {isAm ? 'ትምህርቱን ጀምር' : 'Start Learning'}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {isRemoved || !cartResource ? (
          /* Empty Cart State */
          <div className="max-w-xl mx-auto rounded-3xl border border-dashed border-border/80 bg-card p-10 sm:p-12 text-center space-y-4 shadow-sm my-8">
            <div className="size-16 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto">
              <ShoppingBag className="size-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground">
              {isAm ? 'የግዢ ጋሪዎ ባዶ ነው' : 'Your Cart is Empty'}
            </h2>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              {isAm
                ? 'ምንም የተመረጠ ኮርስ የለም። ወደ ተማሪ ፖርታልዎ መመለስ ወይም አዳዲስ ስልጠናዎችን መመልከት ይችላሉ።'
                : 'You have no items in your cart. You can return to your student dashboard or browse courses.'}
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <Link href="/student/dashboard">
                <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs gap-1.5 shadow-sm">
                  <User className="size-3.5" />
                  {isAm ? 'ወደ ተማሪ ፖርታል' : 'Go to Student Portal'}
                </Button>
              </Link>
              <Link href="/courses">
                <Button variant="outline" className="rounded-xl font-bold text-xs gap-1.5">
                  <ArrowLeft className="size-3.5" />
                  {isAm ? 'ስልጠናዎችን ይመልከቱ' : 'Browse Courses'}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ──── LEFT COLUMN: CART (7 cols) ──── */}
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                {isAm ? 'ጋሪ' : 'Cart'}
              </h1>

              {/* Course Item Card matching Screenshot */}
              <div className="rounded-3xl border border-border/70 bg-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-stretch transition-all">
                {/* Course Thumbnail Image */}
                <div className="sm:w-64 shrink-0 rounded-2xl overflow-hidden aspect-[16/10] bg-slate-900 border border-border/60 relative">
                  <img
                    src={
                      cartResource.thumbnailUrl ||
                      (isVideo ? '/images/course-preview-hero.jpg' : '/images/manual-book-cover.jpg')
                    }
                    alt={cartResource.title}
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </div>

                {/* Course Details */}
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-foreground leading-snug line-clamp-2">
                        {cartResource.title}
                      </h2>
                      <span className="shrink-0 rounded-md bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 text-[10px] font-black tracking-wider text-sky-600 dark:text-sky-400 uppercase">
                        FULL ACCESS
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground font-medium">
                      {isAm ? 'መምህር፦ ' : 'A course by '}
                      <span className="font-semibold text-foreground">
                        {cartResource.instructor || 'Hello Technology Academy'}
                      </span>
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {activityCount} • {cartResource.level || (isAm ? 'ለሁሉም' : 'Everyone')}
                    </p>
                  </div>

                  {/* Price and Remove Button Row */}
                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleRemove}
                      className="text-xs font-semibold text-destructive hover:underline flex items-center gap-1 transition"
                    >
                      <Trash2 className="size-3.5" />
                      <span>{isAm ? 'አስወግድ' : 'Remove'}</span>
                    </button>

                    <div className="text-right">
                      <span className="text-xl sm:text-2xl font-black text-foreground">
                        {basePrice.toLocaleString()} ETB
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ──── RIGHT COLUMN: PAYMENT & SUPPORT (4 cols) ──── */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              {/* Payment Card */}
              <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm space-y-5">
                {/* Header with Credit Card Icon */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-foreground">
                    {isAm ? 'ክፍያ' : 'Payment'}
                  </h3>
                  <CreditCard className="size-5 text-sky-500" />
                </div>

                {/* Total Price */}
                <div>
                  <span className="text-xs text-muted-foreground block font-medium">
                    {isAm ? 'አጠቃላይ ዋጋ' : 'Total Price'}
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl sm:text-3xl font-black text-foreground">
                      {finalPrice.toLocaleString()} ETB
                    </span>
                    {discountApplied && (
                      <span className="text-xs text-muted-foreground line-through">
                        {basePrice.toLocaleString()} ETB
                      </span>
                    )}
                  </div>
                </div>

                {/* Discount Code Section */}
                <div>
                  {!showDiscountInput && !discountApplied ? (
                    <button
                      type="button"
                      onClick={() => setShowDiscountInput(true)}
                      className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{isAm ? 'የቅናሽ ወይም የአፊሊየት ኮድ ያስገቡ +' : 'Add Discount or Affiliate Code +'}</span>
                    </button>
                  ) : discountApplied ? (
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2.5 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Tag className="size-3.5" /> Code &quot;{discountCode.toUpperCase()}&quot; Applied (-{discountAmount} ETB)
                      </span>
                      <button
                        onClick={() => {
                          setDiscountApplied(false)
                          setDiscountAmount(0)
                          setDiscountCode('')
                        }}
                        className="text-[11px] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyDiscount} className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={discountCode}
                          onChange={(e) => setDiscountCode(e.target.value)}
                          placeholder="e.g. WELCOME10"
                          className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-xs uppercase outline-none focus:border-sky-500 font-mono"
                          autoFocus
                        />
                        <Button
                          type="submit"
                          size="sm"
                          className="h-10 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold px-3.5"
                        >
                          Apply
                        </Button>
                      </div>
                      {discountError && (
                        <p className="text-[11px] text-destructive">{discountError}</p>
                      )}
                    </form>
                  )}
                </div>

                {/* Sign-in prompt if not logged in */}
                {!student && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
                    <span>
                      {isAm
                        ? 'ኮርሱን ወደ አካውንትዎ ለማያያዝ እባክዎ ይግቡ ወይም ይመዝገቡ።'
                        : 'Sign in to link this course enrollment to your student account.'}
                    </span>
                    <Link
                      href={`/student/login?redirect=${encodeURIComponent(`/cart?course=${cartResource.id}`)}&course=${encodeURIComponent(cartResource.id)}`}
                      className="font-bold text-blue-600 dark:text-sky-400 hover:underline shrink-0"
                    >
                      {isAm ? 'ግባ' : 'Sign In'}
                    </Link>
                  </div>
                )}

                {/* Big Action Button (Pay Now or Free Instant Enrollment) */}
                <div className="space-y-2">
                  <Button
                    onClick={handlePayNow}
                    disabled={isRedirecting}
                    className="w-full h-13 rounded-xl bg-[#70c922] hover:bg-[#62b01e] text-white font-extrabold text-base shadow-md transition-all duration-200 cursor-pointer disabled:opacity-75"
                  >
                    {isRedirecting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="size-5 animate-spin" />
                        <span>
                          {finalPrice === 0
                            ? isAm
                              ? 'በነጻ በመመዝገብ ላይ...'
                              : 'Enrolling free access...'
                            : isAm
                            ? 'ወደ ቻፓ በማቅናት ላይ...'
                            : 'Connecting to Chapa...'}
                        </span>
                      </span>
                    ) : !student ? (
                      isAm ? 'ይግቡና ይመዝገቡ (Sign In to Enroll)' : 'Sign In to Complete Enrollment'
                    ) : finalPrice === 0 ? (
                      isAm ? 'በነጻ ይመዝገቡ (Enroll for Free)' : 'Enroll for Free (Instant Access)'
                    ) : (
                      isAm ? 'አሁን ይክፈሉ (Pay Now)' : 'Pay Now'
                    )}
                  </Button>
                  {checkoutError && (
                    <p className="text-xs text-destructive text-center font-medium">{checkoutError}</p>
                  )}
                </div>

                {/* Offer Countdown Timer */}
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-rose-500 pt-1">
                  <Clock className="size-3.5" />
                  <span>
                    {isAm ? 'ይህ ቅናሽ የሚያበቃው በ ' : 'This offer ends in '}
                    <span className="font-mono font-bold">
                      {fmt(timeLeft.hours)}h : {fmt(timeLeft.minutes)}m : {fmt(timeLeft.seconds)}s
                    </span>
                  </span>
                </div>
              </div>

              {/* Support / Help Card matching Screenshot */}
              <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-sm space-y-4">
                <div className="flex items-start gap-3">
                  <div className="size-7 rounded-full bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Info className="size-4" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isAm
                      ? 'ክፍያው ካልሰራ እባክዎ ያግኙን። እርስዎን ለመርዳት ዝግጁ ነን።'
                      : 'If the payment is not working, please contact us. We are here to help.'}
                  </p>
                </div>

                {/* Clickable Hotline Phone Button */}
                <div>
                  <a
                    href="tel:+251947747070"
                    className="flex items-center justify-center gap-2 w-full h-11 rounded-xl border border-sky-400 bg-sky-500/5 hover:bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono font-bold text-sm transition"
                  >
                    <Phone className="size-3.5" />
                    <span>+251947747070</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
