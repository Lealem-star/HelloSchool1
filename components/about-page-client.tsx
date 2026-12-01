'use client'

import Link from 'next/link'
import {
  ArrowRight,
  CircuitBoard,
  GraduationCap,
  Target,
  Eye,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageIntro, SiteShell } from '@/components/site'
import { CompanyTrainingCTA } from '@/components/company-training-cta'
import { schoolConfig } from '@/lib/data'
import { useLanguage } from '@/components/language-provider'
import type { PublicInstructor } from '@/lib/content'

interface AboutPageClientProps {
  instructors: PublicInstructor[]
}

export function AboutPageClient({ instructors }: AboutPageClientProps) {
  const { language } = useLanguage()
  const isAm = language === 'am'

  const careerPaths = [
    isAm ? 'የግል ጥገና ሱቅ ባለቤት (Shop Owner)' : 'Independent Repair Shop Owner',
    isAm ? 'የቴሌኮም ሰርቪስ ቴክኒሻን (Telecom Tech)' : 'Telecom Service Technician',
    isAm ? 'የድርጅቶች የአይቲ ሃርድዌር ቴክኒሻን (IT Tech)' : 'Corporate IT Hardware Tech',
    isAm ? 'የሎጂክ ቦርድ BGA ስፔሻሊስት (Micro-Soldering)' : 'Logic Board BGA Specialist',
  ]

  const stats = [
    {
      num: '80%+',
      label: isAm ? 'የተግባር ልምምድ' : 'Hands-On Labs',
      sub: isAm ? 'በቤንች ላይ የሚሰራ' : 'Direct bench practice',
    },
    {
      num: '1:1',
      label: isAm ? 'የግል የስራ ወንበር' : 'Workstation Ratio',
      sub: isAm ? 'የተሟላ መሳሪያዎች' : 'Dedicated equipment',
    },
    {
      num: '100%',
      label: isAm ? 'እውነተኛ ሃርድዌር' : 'Real Hardware',
      sub: isAm ? 'ሲሙሌተር የለም' : 'No software simulations',
    },
    {
      num: 'COC',
      label: isAm ? 'ብሄራዊ እውቅና' : 'National Accreditation',
      sub: isAm ? 'የብቃት ማረጋገጫ ዝግጅት' : 'TVET & COC readiness',
    },
  ]

  return (
    <SiteShell>
      <PageIntro
        eyebrow={isAm ? 'ስለ ሄሎ ቴክኖሎጂ' : 'About Hello Technology'}
        title={isAm ? 'ለተግባር ቅድሚያ የሚሰጥ የቴክኒክ ትምህርት' : 'Practical-First Technical Education'}
        description={
          isAm
            ? 'በንድፈ-ሀሳብ እና በእውነተኛው የላብራቶሪ ስራ መካከል ያለውን ክፍተት በማገናኘት ተማሪዎችን ለስራና ለግል ጥገና ንግድ ብቁ እናደርጋለን።'
            : 'Bridging the gap between abstract theory and real-world diagnostics to equip students for employment and independent repair businesses.'
        }
      />

      <main>
        {/* ── METRICS / NUMBERS STRIP ── */}
        <section className="border-b bg-muted/40 py-10">
          <div className="container mx-auto grid max-w-7xl grid-cols-2 gap-4 px-5 md:grid-cols-4 lg:px-8">
            {stats.map((stat) => (
              <div
                key={stat.num}
                className="group flex flex-col items-center justify-center rounded-2xl border border-border/60 bg-card p-5 text-center shadow-xs transition-all duration-300 hover:scale-[1.03] hover:border-primary/40 hover:shadow-md select-none"
              >
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary">
                  {stat.num}
                </p>
                <p className="mt-1.5 text-sm font-bold text-foreground">
                  {stat.label}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stat.sub}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── FOUNDATIONAL VALUES (MISSION, VISION, METHOD) ── */}
        <section className="bg-gradient-to-r from-[#0c2f86] via-[#1048ca] to-[#155DFC] py-16 px-5 lg:px-8 text-white relative overflow-hidden shadow-inner">
          <div className="absolute -top-24 -left-24 size-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 size-80 rounded-full bg-sky-300/10 blur-3xl pointer-events-none" />

          <div className="container relative mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl mb-10 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-sky-200 backdrop-blur-md mb-3 shadow-sm">
                {isAm ? 'መሰረታዊ መርሆዎቻችን' : 'Foundational Commitments'}
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
                {isAm ? 'የስልጠናችን ዋና ዋና እሴቶች' : 'What Guides Our Academy'}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-3xl border border-white/20 bg-white/10 p-7 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white/20 text-white border border-white/30">
                  <Target className="size-5 text-sky-200" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">
                  {isAm ? 'ተልዕኮ' : 'Our Mission'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                  {isAm
                    ? 'የኢትዮጵያ ወጣቶችና ባለሙያዎችን ዕውቅና ባለው፣ ለስራ ዝግጁ በሚያደርግ የቴክኒክ ክህሎት እና በላብራቶሪ ብቃት ማስታጠቅ።'
                    : schoolConfig.mission}
                </p>
              </div>

              <div className="rounded-3xl border border-white/20 bg-white/10 p-7 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white/20 text-white border border-white/30">
                  <Eye className="size-5 text-sky-200" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">
                  {isAm ? 'ራዕይ' : 'Our Vision'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                  {isAm
                    ? 'በምስራቅ አፍሪካ ለዕውቅና ላለው የቴክኒክና ሙያ ትምህርት እንዲሁም ለሃርድዌር ጥገና ብቃት ቀዳሚና ታማኝ ማዕከል መሆን።'
                    : schoolConfig.vision}
                </p>
              </div>

              <div className="rounded-3xl border border-white/20 bg-white/10 p-7 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white/20 text-white border border-white/30">
                  <Zap className="size-5 text-sky-200" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">
                  {isAm ? 'የስልጠና ዘዴ' : 'Our Methodology'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                  {isAm
                    ? 'የሰርኪውት ንድፍ ትንተና → የቀጥታ ማሳያ በማጉያ ስር → የተማሪዎች የተግባር ልምምድ → የጥራት ፍተሻ (QA)።'
                    : 'Schematics analysis → Live bench demo under magnification → Trainee hands-on drills → Final QA testing.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CAREER PATHWAYS (AS FANCY BUTTONS) ── */}
        <section className="px-5 py-16 lg:px-8 bg-slate-50/70 dark:bg-card/25 border-b border-border/40">
          <div className="container relative mx-auto max-w-7xl">
            <div className="mx-auto max-w-3xl mb-10 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-primary mb-3">
                <GraduationCap className="size-3.5" />
                <span>{isAm ? 'የስራ ዕድሎች' : 'Career Pathways'}</span>
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {isAm ? 'ከተመረቁ በኋላ የሚሰማሩባቸው መስኮች' : 'Where Our Training Leads You'}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {isAm
                  ? 'ተመራቂዎቻችን በቀጥታ ወደ ስራ ወይም ወደ ግል ንግድ የሚገቡባቸው ዋና ዋና የሙያ መስኮች'
                  : 'High-demand vocational opportunities for graduates across Ethiopia'}
              </p>
            </div>

            {/* List as Fancy Buttons */}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              {careerPaths.map((title) => (
                <div
                  key={title}
                  className="group flex min-h-[72px] items-center justify-center rounded-2xl border border-slate-200/90 dark:border-border bg-card px-5 py-4 text-center font-bold text-sm sm:text-base text-foreground shadow-xs transition-all duration-300 hover:scale-[1.03] hover:border-primary/50 hover:bg-primary/5 hover:text-primary hover:shadow-md cursor-default select-none"
                >
                  <span className="leading-snug">{title}</span>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/#courses">
                <Button size="lg" className="rounded-xl px-7 font-bold shadow-md">
                  {isAm ? 'ስልጠናዎችን ይመልከቱ' : 'Explore Courses'} <ArrowRight className="size-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/library">
                <Button size="lg" variant="outline" className="rounded-xl px-7 font-bold shadow-md">
                  {isAm ? 'ኦንላይን ኮርሶች' : 'Online Courses'} <ArrowRight className="size-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ── INSTRUCTORS SECTION ── */}
        {instructors.length > 0 && (
          <section className="px-5 py-16 lg:px-8 border-b border-border/40">
            <div className="container mx-auto max-w-7xl">
              <div className="mb-12 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-primary mb-3">
                  <CircuitBoard className="size-3.5" />
                  <span>{isAm ? 'አሰልጣኞቻችን' : 'Our Mentors'}</span>
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  {isAm ? 'ልምድ ያላቸው ባለሙያዎች' : 'Experienced Practical Mentors'}
                </h2>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {instructors.map((instructor) => (
                  <div
                    key={instructor.name}
                    className="group overflow-hidden rounded-3xl border border-border/60 bg-card shadow-xs transition-all duration-300 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={instructor.image}
                        alt={instructor.name}
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                          {instructor.experience}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-foreground">
                        {instructor.name}
                      </h3>
                      <p className="text-xs font-medium text-muted-foreground">{instructor.role}</p>

                      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/60 pt-3">
                        {instructor.specialties.map((spec) => (
                          <span
                            key={spec}
                            className="rounded-lg bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── MASTER UNIFIED CTA ── */}
        <CompanyTrainingCTA />
      </main>
    </SiteShell>
  )
}
