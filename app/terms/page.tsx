import { Metadata } from 'next'
import Link from 'next/link'
import {
  FileText,
  ShieldAlert,
  GraduationCap,
  BookOpen,
  CreditCard,
  AlertTriangle,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react'
import { SiteShell } from '@/components/site'
import { schoolConfig } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Terms of Service & Online Learning | Hello Technology Training',
  description:
    'Official terms of service for Hello Technology Training (ሄሎ ቴክኖሎጂ ማሰልጠኛ) covering student accounts, self-paced online courses, digital books, Chapa payments, and certificates.',
}

export default function TermsOfServicePage() {
  return (
    <SiteShell>
      <main className="container mx-auto max-w-5xl px-4 sm:px-6 py-12 md:py-16">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-[#155DFC] transition-colors"
          >
            <ArrowLeft className="size-3.5" /> Back to Home
          </Link>
        </div>

        {/* Hero Header Card */}
        <div className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-card via-card to-blue-500/5 p-8 md:p-12 shadow-xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-bold text-[#155DFC] dark:text-sky-400 mb-4">
                <FileText className="size-4" /> Platform &amp; Learning Agreement
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                የአገልግሎትና የመማሪያ ደንብ (Terms of Service)
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                These terms govern your use of the <strong>{schoolConfig.name} ({schoolConfig.englishName})</strong> online learning portal, self-paced video courses, technical books, Chapa payments, and certificate verification services.
              </p>
            </div>
            <div className="shrink-0 text-xs text-muted-foreground bg-muted/40 p-4 rounded-2xl border border-border/60">
              <p className="font-semibold text-foreground">Status:</p>
              <p className="font-mono mt-0.5 text-emerald-600 dark:text-emerald-400">● Officially Active</p>
              <p className="mt-2 font-semibold text-foreground">Learning Mode:</p>
              <p>100% Self-Paced Online</p>
            </div>
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <BookOpen className="size-5 text-[#155DFC] mb-2" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">24/7 Self-Paced</h3>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Study unlocked video masterclasses and repair manuals anytime on your dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <CreditCard className="size-5 text-amber-500 mb-2" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">Chapa Checkout</h3>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Instant course activation upon Chapa payment verification or free 0 ETB enrollment.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <GraduationCap className="size-5 text-emerald-500 mb-2" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">100% Completion</h3>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Finish all lessons in an online video course to earn a QR-verifiable certificate.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <ShieldAlert className="size-5 text-indigo-500 mb-2" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-foreground">Personal License</h3>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Course videos, schematics, and manuals are licensed for individual study only.
            </p>
          </div>
        </div>

        {/* Detailed Articles */}
        <div className="mt-10 space-y-8 text-foreground text-sm leading-relaxed">
          {/* Article 1 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                1
              </span>
              የተማሪ አካውንትና ምዝገባ (Student Accounts &amp; Registration)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mb-3">
              To enroll in online courses, access digital books, and track learning progress, users create a Student Portal account:
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
              <li>You must provide accurate identification and contact details (full name and valid phone number or email address).</li>
              <li>Each student account is strictly personal; sharing login credentials with third parties is prohibited.</li>
              <li>You are responsible for keeping your account password confidential and updating your contact information in your dashboard if it changes.</li>
            </ul>
          </section>

          {/* Article 2 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                2
              </span>
              የኦንላይን ኮርሶችና መጻሕፍት አጠቃቀም (Digital Content &amp; Intellectual Property)
            </h2>
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 mb-4 text-xs">
              <p className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="size-4" /> አስፈላጊ ማሳሰቢያ፡ የይዘት ባለቤትነት መብት
              </p>
              <p className="text-muted-foreground mt-1">
                All video masterclasses, technical repair manuals, schematics, quizzes, and course curricula belong to Hello Technology Training and its instructors. Purchasing or unlocking an item grants a non-transferable, personal learning license.
              </p>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
              <li>You may not copy, screen-record for redistribution, resell, or publicly upload our paid videos or PDF manuals.</li>
              <li>Free-access resources (0 ETB) may be unlocked directly into your student dashboard subject to the same personal-use rules.</li>
            </ul>
          </section>

          {/* Article 3 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                3
              </span>
              ክፍያና የኮርስ መክፈቻ (Pricing &amp; Chapa Checkout)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mb-3">
              All digital courses and technical books are priced in Ethiopian Birr (ETB):
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
              <li>Paid digital enrollments are processed through Chapa Checkout (supporting supported Ethiopian mobile money and bank channels).</li>
              <li>Access to purchased items activates automatically on your Student Dashboard once Chapa confirms a successful transaction.</li>
              <li>Custom corporate or institutional training engagements submitted via our Corporate Training form are quoted and scheduled separately by agreement.</li>
            </ul>
          </section>

          {/* Article 4 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                4
              </span>
              የምስክር ወረቀት አሰጣጥ (Progress &amp; Certificate Eligibility)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mb-3">
              Completion certificates are issued based on verified online learning progress:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border bg-muted/20">
                <p className="font-bold text-foreground">1. Video Courses Only</p>
                <p className="text-muted-foreground mt-1">
                  Certificates are issued for completed online video courses. Technical books and reference manuals do not issue completion certificates.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border bg-muted/20">
                <p className="font-bold text-foreground">2. 100% Lesson Progress</p>
                <p className="text-muted-foreground mt-1">
                  All required lessons and activities in the video course must be marked completed in your Student Portal.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border bg-muted/20">
                <p className="font-bold text-foreground">3. Public QR Verification</p>
                <p className="text-muted-foreground mt-1">
                  Issued certificates can be authenticated anytime via our public <Link href="/verify/certificate" className="text-[#155DFC] underline">Verify Certificate</Link> page.
                </p>
              </div>
            </div>
          </section>

          {/* Article 5 */}
          <section className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-3">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#155DFC] text-white text-xs font-bold">
                5
              </span>
              ተገቢ አጠቃቀምና ስነ-ምግባር (Acceptable Use &amp; Safety Disclaimer)
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Users must interact respectfully across inquiry forms, support channels, and our AI educational advisor. Attempting to bypass payment verification, forge certificates, or interfere with platform security will result in immediate account suspension. Additionally, always follow proper ESD, electrical isolation, and thermal safety precautions when applying repair techniques from our tutorials and manuals on live hardware.
            </p>
          </section>

          {/* Contact Box */}
          <section className="rounded-3xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-6 sm:p-8">
            <h2 className="text-base font-bold text-foreground mb-2">
              Questions Regarding Terms or Platform Services?
            </h2>
            <p className="text-xs text-muted-foreground">
              Contact our support and admissions team ({schoolConfig.businessHours}):
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
              <a
                href={`tel:${schoolConfig.phone}`}
                className="inline-flex items-center gap-1.5 text-foreground hover:text-[#155DFC] transition"
              >
                <Phone className="size-3.5 text-[#155DFC]" /> {schoolConfig.phone}
              </a>
              <a
                href={`mailto:${schoolConfig.email}`}
                className="inline-flex items-center gap-1.5 text-foreground hover:text-[#155DFC] transition"
              >
                <Mail className="size-3.5 text-[#155DFC]" /> {schoolConfig.email}
              </a>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="size-3.5 text-[#155DFC]" /> {schoolConfig.address}
              </span>
            </div>
          </section>
        </div>
      </main>
    </SiteShell>
  )
}
