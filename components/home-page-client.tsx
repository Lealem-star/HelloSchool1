'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CircuitBoard,
  Sparkles,
  Globe,
  Phone,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SiteShell, StatStrip } from '@/components/site'
import { CompanyTrainingCTA } from '@/components/company-training-cta'
import { useLanguage } from '@/components/language-provider'
import { schoolConfig } from '@/lib/data'
import type { PublicCourse } from '@/lib/content'

interface HomePageClientProps {
  courses: PublicCourse[]
}

function getCourseLocalizedTitle(title: string, isAm: boolean): string {
  if (!title) return ''
  const match = title.match(/^([^(]+)\s*\(([^)]+)\)$/)
  if (match) {
    const amharic = match[1].trim()
    const english = match[2].trim()
    return isAm ? (amharic || title) : (english || title)
  }
  return title
}

export function HomePageClient({
  courses,
}: HomePageClientProps) {
  const { language } = useLanguage()
  const isAm = language === 'am'

  const videoRef = useRef<HTMLVideoElement>(null)
  const [isMuted, setIsMuted] = useState(true)

  function toggleMute() {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(videoRef.current.muted)
    }
  }


  const whyChooseUsUsps = [
    isAm ? 'የተሟሉ የማሰልጠኛ መሳሪያዎች መኖራቸው' : 'Complete & Modern Training Equipment',
    isAm ? 'ምስጉንና ብቃት ያላቸው መምህራን መኖራቸው' : 'Experienced & Qualified Instructors',
    isAm ? 'ከዘመኑ ጋር የሚሄድ የዲጂታል ላብራቶሪና ሰርኪዩት መኖሩ' : 'Modern Digital Lab & Circuit Resources',
    isAm ? 'በአገር አቀፍ በብቸኝነት የማስተማሪያ መጽሐፍ ማሳተሙ' : 'Exclusive National Training Textbook Publication',
    isAm ? 'ተማሪዎችን በሚገባ ባለሞያ ብቻ ሳይሆን የስራ ዕድል ፈጥሮ ማስወጣቱ' : 'Graduating Skilled Professionals & Creating Jobs',
    isAm ? 'ክፍያችን ከምናስተምረው ሙሉ ለሙሉ በተግባርና ከዘመኑ መሳሪያዎች አንጻር ሲታይ ቀላል መሆኑ' : 'Affordable Tuition for Full Practical Lab Training',
  ]

  return (
    <SiteShell>
      <main>
        {/* ── HERO SECTION WITH FULL-SCREEN VIDEO BACKGROUND & TEXT OVERLAY ── */}
        <section className="relative w-full overflow-hidden bg-slate-950 text-white min-h-[calc(100vh-62px)] flex items-center">
          {/* Background Video (Hello.mp4) */}
          <video
            ref={videoRef}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="absolute inset-0 size-full object-cover pointer-events-none"
            src="/videos/Hello.mp4"
          />

          {/* Cinematic Gradient Scrims for Perfect Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_40%,rgba(21,93,252,0.35),transparent_65%)] pointer-events-none" />

          {/* Overlay Text Content */}
          <div className="relative z-10 container mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <div className="max-w-3xl animate-fade-in-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white animate-float-slow backdrop-blur-md shadow-lg shadow-black/40">
                <span className="flex size-2 rounded-full bg-emerald-400 animate-ping mr-0.5" />
                <CircuitBoard className="size-3.5 text-sky-300" />
                <span>
                  {isAm
                    ? 'ቴክኒካዊ ትምህርት · በተግባር ላይ የተመሠረተ'
                    : 'Technical Education · Built Around Practice'}
                </span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-6xl text-white leading-tight drop-shadow-lg">
                {isAm ? 'ተፈላጊ የቴክኖሎጂ ክህሎቶችን ይማሩ፤ ' : 'Master High-Demand Tech Skills. '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-sky-100 to-white">
                  {isAm ? 'የወደፊት ህይወትዎን ይገንቡ።' : 'Build Your Future.'}
                </span>
              </h1>

              {/* Direct Action Buttons */}
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link href="/library">
                  <Button
                    size="lg"
                    className="rounded-xl bg-white px-6 font-bold text-[#155DFC] hover:bg-blue-50 shadow-2xl transition duration-300 hover:scale-[1.02]"
                  >
                    {isAm ? 'በኦንላይን ይማሩ' : 'Learn Online'} <ArrowRight className="size-4 ml-1.5" />
                  </Button>
                </Link>

                <Link href="/books">
                  <Button
                    size="lg"
                    className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white px-6 font-bold shadow-2xl transition duration-300 hover:scale-[1.02]"
                  >
                    <BookOpen className="size-4 mr-2" />
                    {isAm ? 'መጽሐፍት ይግዙ' : 'Buy Books'}
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Ambient Sound / Unmute Control in Bottom Right */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            className="absolute bottom-6 right-6 lg:bottom-8 lg:right-8 z-20 flex items-center gap-2 rounded-full border border-white/25 bg-black/50 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/70 hover:border-white/40 transition shadow-lg"
          >
            {isMuted ? (
              <>
                <VolumeX className="size-4 text-white/80" />
                <span>{isAm ? 'ድምፅ ክፈት' : 'Unmute'}</span>
              </>
            ) : (
              <>
                <Volume2 className="size-4 text-emerald-400 animate-pulse" />
                <span>{isAm ? 'ድምፅ ዝጋ' : 'Mute'}</span>
              </>
            )}
          </button>
        </section>

        {/* ── STAT STRIP ── */}
        <StatStrip />

        {/* ── FEATURED COURSES SECTION (BLUE BACKGROUND) ── */}
        <section id="courses" className="scroll-mt-16 bg-gradient-to-r from-[#0c2f86] via-[#1048ca] to-[#155DFC] py-20 px-5 lg:px-8 text-white relative overflow-hidden shadow-inner">
          {/* Subtle ambient lighting effects */}
          <div className="absolute -top-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-sky-300/10 blur-3xl pointer-events-none" />

          <div className="container relative mx-auto max-w-7xl">
            {/* Header */}
            <div className="mx-auto max-w-3xl mb-12 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-sky-200 backdrop-blur-md mb-4 shadow-sm">
                {isAm ? 'የስልጠና ፕሮግራሞች' : 'Our Training Programs'}
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-white">
                {isAm ? 'የምናስተምራቸው ትምህርቶች' : 'Courses We Teach'}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-blue-100/90 max-w-2xl mx-auto">
                {isAm
                  ? 'በሄሎ ቴክኖሎጂ ማሰልጠኛ የሚሰጡ የተግባር እና የክህሎት ማዳበሪያ ስልጠናዎች'
                  : 'Practical, high-demand technical skill training programs offered at Hello Technology.'}
              </p>
            </div>

            {/* Courses List - Fancy Buttons */}
            {courses.length ? (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {courses.map((course) => {
                  const localizedTitle = getCourseLocalizedTitle(course.title, isAm)
                  return (
                    <div
                      key={course.id}
                      className="group flex min-h-[72px] items-center justify-center rounded-2xl bg-white px-5 py-4 text-center font-bold text-sm sm:text-base text-[#0c2f86] shadow-md shadow-blue-950/20 border border-white/80 transition-all duration-300 hover:scale-[1.03] hover:bg-blue-50 hover:text-blue-700 hover:shadow-xl hover:shadow-blue-950/30 cursor-default select-none"
                    >
                      <span className="leading-snug">{localizedTitle}</span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-center text-sm text-blue-200">
                {isAm ? 'ስልጠናዎች ሲታተሙ እዚህ ይታያሉ።' : 'Courses will appear here once they are published.'}
              </p>
            )}
          </div>
        </section>

        {/* ── WHY CHOOSE US / THE PRACTICAL ADVANTAGE (USP) ── */}
        <section className="px-5 py-20 lg:px-8 bg-slate-50/70 dark:bg-card/25 border-b border-border/40">
          <div className="container relative mx-auto max-w-7xl">
            {/* Header */}
            <div className="mx-auto max-w-3xl mb-10 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-primary shadow-xs mb-3">
                <CircuitBoard className="size-3.5" />
                <span>{isAm ? 'የተግባር ልህቀት' : 'The Practical Advantage'}</span>
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {isAm ? 'ለምን ሄሎ ቴክኖሎጂን ይመርጣሉ?' : 'Why Choose Hello Technology'}
              </h2>
            </div>

            {/* USP List as Fancy Buttons */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {whyChooseUsUsps.map((title) => (
                <div
                  key={title}
                  className="group flex min-h-[72px] items-center justify-center rounded-2xl border border-slate-200/90 dark:border-border bg-card px-6 py-4 text-center font-bold text-sm sm:text-base text-foreground shadow-sm transition-all duration-300 hover:scale-[1.03] hover:border-primary/50 hover:bg-primary/5 hover:text-primary hover:shadow-md cursor-default select-none"
                >
                  <span className="leading-snug">{title}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ONLINE COURSES & DIGITAL STUDY (STUDY FROM ANYWHERE) ── */}
        <section className="px-5 py-16 lg:px-8">
          <div className="container relative mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-3xl border border-blue-400/30 bg-[#0d2a75] bg-gradient-to-br from-[#0c2f86] via-[#1048ca] to-[#155DFC] p-8 text-white shadow-2xl md:p-14">
              <div className="absolute -right-20 -bottom-20 size-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="absolute -left-20 -top-20 size-80 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />

              <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                    <Globe className="size-4 text-sky-300" />
                    <span>
                      {isAm
                        ? 'በባህር ዳር በአካል መገኘት አልቻሉም? የትም ሆነው ይማሩ'
                        : "Can't Attend In Person? Study Online Anywhere"}
                    </span>
                  </span>

                  <h2 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl text-white">
                    {isAm
                      ? 'የኦንላይን ቪዲዮ ስልጠናዎች እና ዲጂታል ማንዋሎች'
                      : 'Online Video Masterclasses & Diagnostic Schematics'}
                  </h2>

                  <p className="mt-4 text-base leading-relaxed text-blue-100 font-normal max-w-2xl">
                    {isAm
                      ? 'በኢትዮጵያ ውስጥም ሆነ በውጭ ሀገር ሆነው በራስዎ ምቹ ሰዓት የሚከታተሏቸው የጥገና ቪዲዮዎች፣ የሰርኪውት ንድፎች (Schematics) እና ዲጂታል ማንዋሎች በ24/7 የዕድሜ ልክ መዳረሻ።'
                      : 'Learn from anywhere at your own pace with 24/7 lifetime access to practical repair videos, circuit schematics, and diagnostic manuals.'}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <Link href="/library">
                      <Button
                        size="lg"
                        className="rounded-xl bg-white px-6 font-bold text-[#155DFC] hover:bg-blue-50 shadow-xl transition-all duration-300 hover:scale-[1.02]"
                      >
                        {isAm ? 'ኦንላይን ኮርሶችን ይመልከቱ' : 'Explore Online Courses'}
                        <ArrowRight className="size-4 ml-1.5" />
                      </Button>
                    </Link>

                    <a href={`tel:${schoolConfig.phone.replace(/\s+/g, '')}`}>
                      <Button
                        size="lg"
                        variant="outline"
                        className="rounded-xl border-white/50 bg-white/10 text-white hover:border-white hover:bg-white/20 transition-all font-semibold"
                      >
                        <Phone className="size-4 mr-2" />
                        {schoolConfig.phone}
                      </Button>
                    </a>
                  </div>
                </div>

                {/* Right Column: Visual Banner */}
                <div className="lg:col-span-5">
                  <div className="relative group overflow-hidden rounded-3xl border border-white/30 bg-white/10 shadow-2xl backdrop-blur-md">
                    <img
                      src="/images/online-learning-banner.png"
                      alt={
                        isAm
                          ? 'የኦንላይን ትምህርት በሄሎ ቴክኖሎጂ'
                          : "Can't Attend In Person? Study Online Anywhere"
                      }
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#155DFC]/90 px-3.5 py-1.5 font-bold backdrop-blur-md shadow-md text-white border border-white/20">
                        <Sparkles className="size-3.5 text-amber-300" />
                        {isAm ? '24/7 የዲጂታል መዳረሻ' : '24/7 Digital Access'}
                      </span>
                      <span className="rounded-lg bg-black/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md border border-white/15">
                        {isAm ? '100% በራስዎ ምቹ ሰዓት' : '100% Self-Paced'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── UNIFIED MASTER CTA: INDIVIDUAL & INSTITUTIONAL WORKFORCE ── */}
        <CompanyTrainingCTA />
      </main>
    </SiteShell>
  )
}

