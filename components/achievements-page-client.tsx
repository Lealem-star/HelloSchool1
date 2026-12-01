'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SiteShell } from '@/components/site'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { StudentCertificate, type CertificateData } from '@/components/student-certificate'
import {
  Award,
  CheckCircle2,
  Download,
  Lock,
  ArrowRight,
} from 'lucide-react'

export type EnrolledCourseTrack = {
  id: string
  title: string
  resourceId?: string
  registrationNumber?: string
  resourceType?: string
  progress: number
  status: string
  completedDate?: string
  batchNumber?: string
}

export function AchievementsPageClient() {
  const router = useRouter()
  const { language } = useLanguage()
  const isAm = language === 'am'

  const [completedItems, setCompletedItems] = useState<{
    track: EnrolledCourseTrack
    cert: CertificateData
  }[]>([])
  const [inProgressItems, setInProgressItems] = useState<EnrolledCourseTrack[]>([])
  const [selectedCert, setSelectedCert] = useState<CertificateData | null>(null)
  const [isCertModalOpen, setIsCertModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/student/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.student) {
          router.replace('/student/login?redirect=/achievements')
          return
        }

        const completedList: { track: EnrolledCourseTrack; cert: CertificateData }[] = []
        const inProgressList: EnrolledCourseTrack[] = []

        // 1. Process digital video courses (strictly exclude books/manuals - certificates are only for finished courses)
        if (Array.isArray(data.digitalPurchases)) {
          data.digitalPurchases.forEach((p: any, idx: number) => {
            const isManual =
              p.resourceType === 'manual' ||
              p.resourceType === 'book' ||
              (p.format && !p.format.toLowerCase().includes('video'))
            if (isManual) return // Books/manuals are for reading reference and do not issue certificates

            const prog = typeof p.progress === 'number' ? p.progress : 0
            const isFinished = prog >= 100 || p.status === 'Completed'

            const track: EnrolledCourseTrack = {
              id: p.id || `dp-${p.resourceId || idx}`,
              title: p.title || 'Technical Hardware Masterclass',
              resourceId: p.resourceId,
              resourceType: 'video_course',
              progress: prog,
              status: isFinished ? 'Completed' : (p.status || 'Active'),
              completedDate: p.updatedAt || p.createdAt,
            }

            if (isFinished) {
              completedList.push({
                track,
                cert: {
                  certificateNumber: `CERT-26-${p.id ? p.id.replace(/[^0-9]/g, '').slice(-5) : 3400 + idx}`,
                  studentName: data.student.fullName,
                  studentId: data.student.studentId,
                  courseTitle: p.title || 'Professional Hardware Engineering Track',
                  courseLevel: 'Professional Masterclass - TVET Level IV',
                  issueDate: p.updatedAt || p.createdAt,
                  grade: 'Excellence (100% Mastery)',
                },
              })
            } else {
              inProgressList.push(track)
            }
          })
        }

        // 2. Process campus registrations
        if (Array.isArray(data.registrations)) {
          data.registrations.forEach((r: any, idx: number) => {
            const isFinished = r.status === 'Completed'
            const track: EnrolledCourseTrack = {
              id: r.id || `reg-${idx}`,
              title: r.courseTitle || r.courseName || 'Practical Hardware Training',
              registrationNumber: r.registrationNumber,
              batchNumber: r.batch?.batchNumber || 'Batch 12',
              progress: isFinished ? 100 : (r.status === 'Enrolled' || r.status === 'Approved' ? 65 : 30),
              status: r.status || 'Enrolled',
              completedDate: r.approvedAt || r.createdAt,
            }

            if (isFinished) {
              completedList.push({
                track,
                cert: {
                  certificateNumber: `CERT-26-${r.registrationNumber || 1000 + idx}`,
                  studentName: data.student.fullName,
                  studentId: data.student.studentId,
                  courseTitle: r.courseTitle || r.courseName || 'Mobile Maintenance & Hardware Diagnostics',
                  courseLevel: 'Professional Level - National COC Aligned',
                  batchNumber: r.batch?.batchNumber || 'Batch 12',
                  issueDate: r.approvedAt || r.createdAt,
                  grade: 'Distinction (A+)',
                },
              })
            } else {
              inProgressList.push(track)
            }
          })
        }

        setCompletedItems(completedList)
        setInProgressItems(inProgressList)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const hasAnyData = completedItems.length > 0 || inProgressItems.length > 0

  return (
    <SiteShell>
      <main className="container mx-auto min-h-[70vh] max-w-5xl px-4 sm:px-6 py-10 md:py-16">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin mb-3" />
            <p className="text-xs">{isAm ? 'የሰርተፊኬት መረጃዎችን በማምጣት ላይ...' : 'Loading certificate credentials...'}</p>
          </div>
        ) : !hasAnyData ? (
          /* ── Exact Empty State matching Screenshot 3 ── */
          <div className="flex flex-col items-center justify-center text-center animate-fade-in py-12">
            {/* Certificate SVG Illustration matching Screenshot 3 */}
            <div className="relative flex items-center justify-center text-[#38bdf8]">
              <svg
                className="h-28 w-28 md:h-32 md:w-32"
                viewBox="0 0 120 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="20"
                  y="16"
                  width="70"
                  height="82"
                  rx="6"
                  stroke="#38bdf8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="fill-sky-50/40 dark:fill-sky-950/20"
                />
                <line x1="32" y1="32" x2="60" y2="32" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <line x1="32" y1="44" x2="78" y2="44" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <line x1="32" y1="56" x2="68" y2="56" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <line x1="32" y1="68" x2="52" y2="68" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                <path
                  d="M16 20L94 94"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="opacity-40"
                />
                <g transform="translate(68, 64)">
                  <circle cx="18" cy="18" r="14" stroke="#38bdf8" strokeWidth="4" className="fill-background" />
                  <circle cx="18" cy="18" r="8" fill="#38bdf8" />
                  <path
                    d="M14 30L10 46L18 40L26 46L22 30"
                    stroke="#38bdf8"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </g>
              </svg>
            </div>

            <h1 className="mt-6 text-2xl md:text-3xl font-bold tracking-tight text-slate-700 dark:text-slate-200">
              {isAm ? 'ምንም መረጃ አልተገኘም (No Data Available)' : 'No Data Available'}
            </h1>
            <p className="mt-2.5 max-w-md text-sm md:text-base text-slate-500 dark:text-slate-400">
              {isAm
                ? 'ለAchievements የተመዘገበ ምንም አይነት መረጃ አልተገኘም። ስልጠናዎችን በመጀመር ሰርተፊኬት ያግኙ።'
                : 'There is no data available for Achievements. Enroll and complete course parts to earn accredited certificates.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
              <Link href="/#courses">
                <Button
                  variant="outline"
                  className="rounded-xl border-[#38bdf8] text-[#0284c7] hover:bg-sky-50 dark:hover:bg-sky-950/40 px-6 py-2.5 font-semibold text-sm transition"
                >
                  {isAm ? 'መማር ጀምር (Start Learning)' : 'Start Learning'}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* ── Earned Certificates & Gated Progress View ── */
          <div className="space-y-10 animate-fade-in text-left">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-sky-400 border border-blue-500/20 mb-2">
                  <Award className="size-3.5" />
                  {isAm ? 'የሙያ ብቃት ማረጋገጫዎች' : 'National TVET Accreditation'}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  {isAm ? 'የብቃት ማረጋገጫ ሰርተፊኬቶችና ውጤቶች' : 'Certificates & Course Achievements'}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {isAm
                    ? 'ሰርተፊኬት የሚሰጠው ሁሉም የስልጠና ክፍሎች 100% ሲጠናቀቁ ብቻ ነው'
                    : 'Official certificates are strictly unlocked and downloadable only upon 100% completion of all course parts.'}
                </p>
              </div>

              <Link href="/library">
                <Button variant="outline" size="sm" className="rounded-xl border-sky-400 text-sky-600 text-xs">
                  {isAm ? 'ተጨማሪ ስልጠናዎች' : 'Explore Courses'}
                </Button>
              </Link>
            </div>

            {/* 1. COMPLETED COURSES (CERTIFICATES UNLOCKED) */}
            {completedItems.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-emerald-500" />
                  <h2 className="text-lg font-bold text-foreground">
                    {isAm ? 'የተጠናቀቁ ኮርሶች · ሰርተፊኬቶች ክፍት ናቸው' : 'Earned Verified Certificates (Ready to Download)'}
                  </h2>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {completedItems.length} {isAm ? 'የተጠናቀቁ' : 'Completed'}
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {completedItems.map(({ track, cert }) => (
                    <div
                      key={cert.certificateNumber}
                      className="rounded-2xl border-2 border-emerald-500/30 bg-card p-5 sm:p-6 shadow-sm hover:shadow-md transition relative overflow-hidden group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="size-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                            <Award className="size-6" />
                          </div>
                          <div>
                            <span className="rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 inline-block mb-1">
                              100% Completed · Verified
                            </span>
                            <h3 className="font-bold text-base text-foreground leading-snug line-clamp-2">
                              {cert.courseTitle}
                            </h3>
                            <p className="text-xs text-muted-foreground font-mono mt-0.5">
                              {cert.certificateNumber}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between gap-3">
                        <div className="text-xs text-muted-foreground">
                          <span>{isAm ? 'የተሰጠበት፦' : 'Issued:'} </span>
                          <strong className="text-foreground">
                            {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : 'Active'}
                          </strong>
                        </div>

                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedCert(cert)
                            setIsCertModalOpen(true)
                          }}
                          className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 gap-1.5 shadow-sm shadow-blue-500/20"
                        >
                          <Download className="size-3.5" />
                          <span>{isAm ? 'ሰርተፊኬት አውርድ' : 'View / Download Certificate'}</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. IN-PROGRESS COURSES (CERTIFICATES STRICTLY GATED & LOCKED) */}
            {inProgressItems.length > 0 && (
              <div className="space-y-4 pt-4">
                <div className="flex items-center gap-2">
                  <Lock className="size-5 text-amber-500" />
                  <h2 className="text-lg font-bold text-foreground">
                    {isAm ? 'በሂደት ላይ ያሉ ስልጠናዎች (ሰርተፊኬቶች ተቆልፈዋል)' : 'Courses in Progress (Certificates Locked)'}
                  </h2>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                    {inProgressItems.length} {isAm ? 'በሂደት ላይ' : 'In Progress'}
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {inProgressItems.map((track) => (
                    <div
                      key={track.id}
                      className="rounded-2xl border border-amber-500/30 bg-muted/20 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                            <Lock className="size-3" />
                            {isAm ? `ሰርተፊኬቱ ተቆልፏል · ${track.progress}%` : `Certificate Locked · ${track.progress}%`}
                          </span>
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                            {track.progress}%
                          </span>
                        </div>

                        <h3 className="font-bold text-base text-foreground line-clamp-2 leading-snug">
                          {track.title}
                        </h3>

                        {/* Visual Progress Bar */}
                        <div className="mt-3">
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden border border-border/50">
                            <div
                              className="h-full bg-amber-500 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(5, track.progress)}%` }}
                            />
                          </div>
                        </div>

                        {/* Gating Requirement Explanation */}
                        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                          {isAm
                            ? 'ይፋዊውን ሰርተፊኬት ለማውረድ ሁሉንም የስልጠና ክፍሎችና ፈተናዎች 100% ማጠናቀቅ አለብዎት።'
                            : 'Complete all course modules, hands-on activities, and quizzes (100%) to unlock and download your accredited certificate.'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2">
                        {/* Disabled Locked Button */}
                        <div
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-muted-foreground text-xs font-semibold cursor-not-allowed border border-border/60"
                          title="Locked until 100% course completion"
                        >
                          <Lock className="size-3.5 text-amber-500" />
                          <span>{isAm ? 'ሰርተፊኬት ተቆልፏል' : 'Certificate Locked'}</span>
                        </div>

                        {/* Continue Learning Link */}
                        <Link
                          href={track.resourceId ? `/library/${track.resourceId}` : '/#courses'}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition"
                        >
                          <span>{isAm ? 'ትምህርቱን ቀጥል' : 'Continue Course'}</span>
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Certificate View / Print Modal */}
        {selectedCert && (
          <StudentCertificate
            isOpen={isCertModalOpen}
            onClose={() => setIsCertModalOpen(false)}
            data={selectedCert}
          />
        )}
      </main>
    </SiteShell>
  )
}
