'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import {
  ArrowRight,
  BookOpen,
  CircuitBoard,
  Clock,
  Search,
  Video,
  X,
  Lock,
  Play,
  ShoppingBag,
  BarChart3,
  ListChecks,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PublicCourse, PublicLibraryItem } from '@/lib/content'
import { SearchField, SiteShell } from '@/components/site'
import { DigitalPurchaseModal } from '@/components/digital-purchase-modal'
import { DIGITAL_CATALOG } from '@/lib/digital-catalog'

/* ──────────────────────────────────────────────────────────────
   Courses Catalog Component ("What You Can Learn" Curriculum)
   Pure course descriptions & practical curriculum for training tracks.
   ────────────────────────────────────────────────────────────── */

export function CoursesCatalog({
  courses,
  categories,
}: {
  courses: PublicCourse[]
  categories: string[]
}) {
  const { language } = useLanguage()
  const isAm = language === 'am'

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All courses')

  const allCategories = useMemo(() => {
    return Array.from(new Set(categories))
  }, [categories])

  const filtered = useMemo(
    () =>
      courses.filter(
        (c) =>
          (category === 'All courses' || c.category === category) &&
          `${c.title} ${c.description} ${c.skills?.join(' ') ?? ''}`.toLowerCase().includes(query.toLowerCase())
      ),
    [courses, query, category]
  )

  return (
    <SiteShell>
      <main className="container mx-auto max-w-7xl px-5 py-8 md:py-12 lg:px-8">
        {/* Top Header: What You Can Learn / Courses */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2">
            <CircuitBoard className="size-3.5" />
            <span>{isAm ? 'ምን መማር ይችላሉ' : 'What you can learn'}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
            {isAm ? 'ስልጠናዎቻችን እና ካሪኩለም' : 'Courses & Practical Curriculum'}
          </h1>
          <p className="mt-2 text-xs md:text-sm text-muted-foreground mx-auto max-w-2xl">
            {isAm
              ? 'በሄሎ ቴክኖሎጂ የሚሰጡ የተግባር ስልጠናዎች ዝርዝር። በእያንዳንዱ ስልጠና ምን እንደሚማሩ፣ የሚካተቱ የካሪኩለም ክፍሎች እና የሚጨብጧቸውን የሞያ ክህሎቶች እዚህ ያገኛሉ።'
              : 'Explore our accredited hands-on vocational courses and practical training curriculum. Discover what skills you will master, workshop equipment used, and syllabus modules.'}
          </p>
          <div className="mt-5 mx-auto max-w-md">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder={isAm ? 'ስልጠናዎችን ይፈልጉ...' : 'Search courses...'}
            />
          </div>
        </div>

        {/* Informative Banner: Direct to Online Courses (/library) for online registration */}
        <div className="mb-8 rounded-3xl border border-sky-500/30 bg-gradient-to-r from-sky-500/10 via-blue-500/10 to-indigo-500/10 p-5 md:p-6 backdrop-blur-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
              <Video className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-blue-600 dark:text-sky-400">
                  {isAm ? 'ኦንላይን መማር ይፈልጋሉ?' : 'Online Courses Registration'}
                </span>
                <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] px-2 py-0.5">
                  {isAm ? '24/7 ይገኛል' : 'Instant 24/7 Access'}
                </span>
              </div>
              <h3 className="text-sm md:text-base font-bold text-foreground">
                {isAm ? 'በራስዎ ፍጥነት የሚማሩባቸው ኦንላይን ኮርሶች እና የጥገና መመሪያዎች' : 'Self-Paced Online Courses & Technical Manuals'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isAm
                  ? 'የተግባር ቪዲዮዎችን እና የሰርኪውት ንድፎችን በስልክዎ ወይም በላፕቶፕዎ ይመልከቱ። በቴሌብር በቅጽበት ይክፈቱ።'
                  : 'Register online for video masterclasses and repair schematics with 100% automated access via Chapa.'}
              </p>
            </div>
          </div>
          <Link href="/library" className="shrink-0">
            <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 shadow-md shadow-blue-500/20 flex items-center gap-2">
              <span>{isAm ? 'ኦንላይን ኮርሶችን ይመልከቱ' : 'Browse Online Courses'}</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>

        {/* Categories Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b pb-4">
          {['All courses', ...allCategories].map((item) => {
            const label = item === 'All courses' ? (isAm ? 'ሁሉም ስልጠናዎች' : 'All courses') : item
            const active = category === item
            return (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25 scale-[1.02]'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Courses Grid: What You Can Learn */}
        {filtered.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const duration = course.duration || (isAm ? 'ተግባራዊ ስልጠና' : 'Practical Workshop')
              const level = course.level || (isAm ? 'ለሁሉም' : 'All Levels')
              const moduleCount = course.syllabus ? course.syllabus.length : 0

              return (
                <article
                  key={course.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-card shadow-xs transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-blue-500/40"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={course.image || '/images/helloschool.jpg?v=2'}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                    {/* Category pill */}
                    <span className="absolute top-3 left-3 z-10 rounded-lg bg-black/60 backdrop-blur-md text-white px-2.5 py-1 text-[11px] font-bold border border-white/20">
                      {course.category}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h2 className="text-base md:text-lg font-bold text-foreground leading-snug group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2">
                        {course.title}
                      </h2>
                      <p className="mt-2 text-xs md:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {course.description}
                      </p>

                      {/* Skills tags */}
                      {course.skills && course.skills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {course.skills.slice(0, 3).map((skill, idx) => (
                            <span
                              key={idx}
                              className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-3">
                      {/* Stats Row: Level + Duration + Modules */}
                      <div className="flex items-center justify-between text-[11px] md:text-xs text-muted-foreground mb-3.5">
                        <span className="flex items-center gap-1">
                          <BarChart3 className="size-3.5 text-sky-500 shrink-0" />
                          <span>{level}</span>
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5 text-sky-500 shrink-0" />
                          <span>{duration}</span>
                        </span>

                        <span className="flex items-center gap-1">
                          <ListChecks className="size-3.5 text-sky-500 shrink-0" />
                          <span>{moduleCount ? `${moduleCount} ${isAm ? 'ሞጁሎች' : 'Modules'}` : (isAm ? 'ተግባራዊ' : 'Practical')}</span>
                        </span>
                      </div>

                      {/* Pure View Details link */}
                      <Link
                        href={`/courses/${course.slug}`}
                        className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs md:text-sm py-2.5 transition shadow-sm flex items-center justify-center gap-2 group/btn"
                      >
                        <span>{isAm ? 'ዝርዝሩን ይመልከቱ' : 'View Details'}</span>
                        <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed p-14 text-center">
            <Search className="mx-auto size-8 text-muted-foreground" />
            <h2 className="mt-4 font-bold">{isAm ? 'ምንም ስልጠና አልተገኘም' : 'No courses found'}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isAm ? 'እባክዎ ሌላ ቃል ይፈልጉ ወይም ፊልተሩን ያጥፉ።' : 'Try another search or clear the category filter.'}
            </p>
          </div>
        )}
      </main>
    </SiteShell>
  )
}

/* ──────────────────────────────────────────────────────────────
   Enhanced Interactive Media / Preview Modal
   ────────────────────────────────────────────────────────────── */
function ResourceModal({
  resource,
  onClose,
  onBuy,
}: {
  resource: PublicLibraryItem | null
  onClose: () => void
  onBuy?: (resource: PublicLibraryItem) => void
}) {
  const { language } = useLanguage()
  const isAm = language === 'am'
  const [activeLessonIndex, setActiveLessonIndex] = useState(0)

  if (!resource) return null

  const catalogMeta = DIGITAL_CATALOG[resource.id]
  const isVideo =
    resource.format.toLowerCase().includes('video') ||
    (resource.pages && resource.pages.toLowerCase().includes('hour')) ||
    (resource.pages && resource.pages.toLowerCase().includes('lesson'))

  let parsedLessons: any[] = []
  if (resource.lessons) {
    try {
      parsedLessons = typeof resource.lessons === 'string' ? JSON.parse(resource.lessons) : resource.lessons
    } catch {}
  }
  const lessons = Array.isArray(parsedLessons) && parsedLessons.length > 0
    ? parsedLessons
    : (catalogMeta?.lessons || (resource.fileUrl ? [
        {
          id: `${resource.id}-les-1`,
          title: resource.title,
          duration: resource.pages || 'Video Lesson',
          videoUrl: resource.fileUrl,
          summary: resource.description,
        },
      ] : []))

  const activeLesson = lessons[activeLessonIndex] || lessons[0]
  const videoSrc = activeLesson?.videoUrl || resource.fileUrl || ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative my-8 w-full max-w-4xl overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className={`flex size-10 items-center justify-center rounded-xl text-white shadow-sm ${
              isVideo ? 'bg-blue-600' : 'bg-indigo-600'
            }`}>
              {isVideo ? <Video className="size-5" /> : <BookOpen className="size-5" />}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {resource.category}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {isVideo ? (isAm ? 'የቪዲዮ ኮርስ ማሳያ' : 'Video Masterclass Preview') : (isAm ? 'ቴክኒካል መጽሐፍ / ማኑዋል' : 'Technical Book / Manual')}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-foreground leading-tight line-clamp-1">
                {resource.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Close modal"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6 sm:p-8">
          {isVideo ? (
            /* ─── VIDEO PREVIEW PLAYER & LESSONS ─── */
            <div className="space-y-6">
              {/* Video Player */}
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-lg">
                <div className="relative aspect-video w-full">
                  <video
                    key={videoSrc}
                    src={videoSrc}
                    controls
                    poster={resource.thumbnailUrl || '/images/course-preview-hero.jpg'}
                    className="size-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between bg-slate-950 px-4 py-2.5 text-xs text-white">
                  <span className="flex items-center gap-2 font-medium">
                    <Play className="size-3.5 fill-red-500 text-red-500" />
                    <span>{activeLesson?.title}</span>
                  </span>
                  <span className="text-slate-400 font-mono">{activeLesson?.duration}</span>
                </div>
              </div>

              {/* Lesson Switcher */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  {isAm ? 'በኮርሱ ውስጥ የተካተቱ የቪዲዮ ክፍለ-ጊዜዎች' : 'Interactive Lesson Milestones'}
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {lessons.map((lesson, idx) => (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLessonIndex(idx)}
                      className={`flex flex-col text-left p-3 rounded-xl border text-xs transition-all duration-200 ${
                        activeLessonIndex === idx
                          ? 'border-blue-600 bg-blue-600/10 text-foreground ring-1 ring-blue-500'
                          : 'border-border/60 bg-card hover:border-primary/40 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-foreground mb-1">
                        <span className="line-clamp-1">{lesson.title}</span>
                        <span className="font-mono text-[10px] text-primary">{lesson.duration}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-2">
                        {lesson.summary}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ─── BOOK / MANUAL PREVIEW ─── */
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start rounded-2xl border border-border/80 bg-muted/20 p-5">
                <div className="w-full md:w-48 shrink-0 overflow-hidden rounded-xl border border-border/80 shadow-md">
                  <img
                    src={resource.thumbnailUrl || '/images/manual-book-cover.jpg'}
                    alt={resource.title}
                    className="w-full aspect-[4/5] object-cover"
                  />
                </div>
                <div className="flex-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
                    <BookOpen className="size-3" /> {isAm ? 'የተረጋገጠ የጥገና መጽሐፍ' : 'Verified Technician Handbook'}
                  </span>
                  <h4 className="text-xl font-bold text-foreground">{resource.title}</h4>
                  <p className="mt-1 text-xs text-muted-foreground font-medium">
                    {isAm ? 'አዘጋጅ፦ ' : 'Author : '} <span className="font-semibold text-foreground">{resource.instructor || 'Hello Technology Academy'}</span>
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {resource.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg bg-card border px-3 py-1 font-semibold text-foreground">
                      📄 {resource.pages || '250 Pages'}
                    </span>
                    <span className="rounded-lg bg-card border px-3 py-1 font-semibold text-foreground">
                      📊 {resource.level || 'All Skill Levels'}
                    </span>
                    <span className="rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-3 py-1 font-bold">
                      {resource.priceETB === 0 ? (isAm ? 'ነፃ መዳረሻ' : 'Free Access') : `${resource.priceETB} ETB`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sample Chapters Table */}
              <div className="rounded-2xl border border-border/80 overflow-hidden">
                <div className="bg-muted/40 px-4 py-3 border-b border-border/60">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    {isAm ? 'የምዕራፎች ማውጫና የሰርኪዩት ንድፎች' : 'Chapter Table of Contents & Schematics'}
                  </h5>
                </div>
                <div className="divide-y divide-border/60 text-xs">
                  <div className="p-3.5 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <p className="font-bold text-foreground">Chapter 1: Power Rail Architectures & Voltage Injection</p>
                      <p className="text-muted-foreground text-[11px]">Primary buck converters, VDD_MAIN drop testing, and short detection</p>
                    </div>
                    <span className="font-mono text-muted-foreground text-[11px]">pp. 1 - 42</span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <p className="font-bold text-foreground">Chapter 2: USB Fast Charging & Handshake Protocols</p>
                      <p className="text-muted-foreground text-[11px]">Type-C CC orientation lines, OVP protection MOSFETs, and battery NTC logic</p>
                    </div>
                    <span className="font-mono text-muted-foreground text-[11px]">pp. 43 - 88</span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between hover:bg-muted/20">
                    <div>
                      <p className="font-bold text-foreground">Chapter 3: Display Backlight Boost & T-CON Calibration</p>
                      <p className="text-muted-foreground text-[11px]">Inductor boost ratios, high-voltage diode arrays, and cathode feedback rails</p>
                    </div>
                    <span className="font-mono text-muted-foreground text-[11px]">pp. 89 - 142</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Specifications Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-muted/40 p-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">{isAm ? 'ፎርማት' : 'Format'}</p>
              <p className="mt-1 font-semibold text-foreground">{resource.format || (isVideo ? 'Video Course' : 'Book / PDF')}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{isAm ? 'የደረጃ ከፍታ' : 'Difficulty'}</p>
              <p className="mt-1 font-semibold text-foreground">{resource.level || 'Everyone'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{isVideo ? (isAm ? 'የቪዲዮ ቆይታ' : 'Video Duration') : (isAm ? 'የገጽ ብዛት' : 'Page Count')}</p>
              <p className="mt-1 font-semibold text-foreground">{resource.pages || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">{isAm ? 'ክፍያ' : 'Price'}</p>
              <p className="mt-1 font-bold text-primary">
                {resource.priceETB === 0
                  ? (isAm ? 'ነፃ' : 'Free')
                  : `${resource.priceETB} ETB`}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/30 px-6 py-4">
          <Button variant="outline" size="sm" onClick={onClose} className="rounded-xl">
            {isAm ? 'ዝጋ' : 'Close preview'}
          </Button>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <Lock className="size-3" /> {isAm ? 'የተጠበቀ ዲጂታል ትምህርት' : 'Protected Digital Curriculum'}
            </span>
            <Button
              size="sm"
              onClick={() => {
                if (onBuy) {
                  const resToBuy = resource
                  onClose()
                  onBuy(resToBuy)
                }
              }}
              className="rounded-xl gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/25 px-5"
            >
              <ShoppingBag className="size-3.5" />
              {resource.priceETB === 0
                ? (isAm ? 'በነፃ ይመልከቱ' : 'Access For Free')
                : (isAm
                  ? `አሁኑኑ ይግዙ · ${resource.priceETB} ብር`
                  : `Get Started · ${resource.priceETB} ETB`)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────
   Enhanced Digital Library Catalog Component
   ────────────────────────────────────────────────────────────── */
export function LibraryCatalog({
  resources,
  categories,
  mode = 'all',
}: {
  resources: PublicLibraryItem[]
  categories: string[]
  mode?: 'all' | 'videos' | 'books'
}) {
  const { language } = useLanguage()
  const isAm = language === 'am'

  // Modals state
  const [selectedResource, setSelectedResource] = useState<PublicLibraryItem | null>(null)
  const [purchasingResource, setPurchasingResource] = useState<PublicLibraryItem | null>(null)

  const items = useMemo(() => {
    if (mode === 'videos') {
      return resources.filter(
        (r) =>
          r.format.toLowerCase().includes('video') ||
          (r.pages && (r.pages.toLowerCase().includes('hour') || r.pages.toLowerCase().includes('lesson')))
      )
    }
    if (mode === 'books') {
      return resources.filter(
        (r) =>
          !r.format.toLowerCase().includes('video') &&
          !(r.pages && r.pages.toLowerCase().includes('hour'))
      )
    }
    return resources
  }, [resources, mode])

  const isBooksMode = mode === 'books'

  return (
    <SiteShell>
      <main className="container mx-auto max-w-7xl px-5 py-12 lg:px-8">
        {/* ── HEADER (Hidden on Books mode as requested) ── */}
        {!isBooksMode && (
          <section className="mb-12 text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/25 bg-sky-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-3 shadow-xs">
              <Video className="size-3.5 text-sky-600 dark:text-sky-400" />
              <span>{isAm ? 'ኦንላይን ኮርሶች' : 'Online Courses'}</span>
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              {isAm ? 'የኦንላይን ቪዲዮ ስልጠናዎች' : 'Online Video Masterclasses'}
            </h1>
          </section>
        )}

        {/* ── RESOURCE CARDS GRID ── */}
        {items.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((resource) => {
              const isVideo =
                resource.format.toLowerCase().includes('video') ||
                (resource.pages && resource.pages.toLowerCase().includes('hour')) ||
                (resource.pages && resource.pages.toLowerCase().includes('lesson'))

              // Extract duration / page count & activity count
              let durationOrPages = resource.pages || (isVideo ? '6:00' : '180 Pages')
              let activityCount = isVideo ? '18 Lessons' : '8 Chapters'

              if (resource.pages && resource.pages.includes('·')) {
                const parts = resource.pages.split('·')
                durationOrPages = parts[0].trim().replace(/Hours?/i, '').trim()
                activityCount = parts[1].trim()
              } else if (isVideo) {
                activityCount = '15 Activities'
              } else {
                activityCount = '6 Chapters'
              }

              const thumbImage =
                resource.thumbnailUrl ||
                (isVideo ? '/images/course-preview-hero.jpg' : '/images/manual-book-cover.jpg')

              return (
                <article
                  key={resource.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl"
                >
                  <div>
                    {/* Media Thumbnail Container with Circular Play Button Overlay */}
                    <Link
                      href={`/library/${resource.id}`}
                      className="relative block aspect-[16/10] overflow-hidden bg-slate-900 cursor-pointer"
                    >
                      <img
                        src={thumbImage}
                        alt={resource.title}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                      {/* Top-Left Format Pill */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white shadow-md backdrop-blur-md ${
                            isVideo ? 'bg-blue-600/90' : 'bg-indigo-600/90'
                          }`}
                        >
                          {isVideo ? <Video className="size-3" /> : <BookOpen className="size-3" />}
                          {isVideo
                            ? (isAm ? 'ኦንላይን ቪዲዮ ኮርስ' : 'Online Video Course')
                            : (isAm ? 'ቴክኒካል መጽሐፍ' : 'Book / Manual')}
                        </span>
                      </div>

                      {/* Top-Right Price Tag */}
                      <div className="absolute top-3 right-3">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold shadow-md backdrop-blur-md ${
                            resource.priceETB === 0
                              ? 'bg-emerald-600/90 text-white'
                              : 'bg-black/75 text-white border border-white/20'
                          }`}
                        >
                          {resource.priceETB === 0
                            ? (isAm ? 'ነፃ' : 'Free')
                            : `${resource.priceETB} ETB`}
                        </span>
                      </div>

                      {/* Centered Circular Dark Play Button (exact style from Screenshots 2 & 3!) */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-slate-950/70 backdrop-blur-md text-white shadow-xl border border-white/20 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:border-primary">
                          {isVideo ? (
                            <Play className="size-5 fill-white ml-0.5" />
                          ) : (
                            <BookOpen className="size-5 text-white" />
                          )}
                        </div>
                      </div>
                    </Link>

                    {/* Card Body */}
                    <div className="p-5">
                      {/* Title */}
                      <Link href={`/library/${resource.id}`} className="block">
                        <h3 className="text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2 cursor-pointer">
                          {resource.title}
                        </h3>
                      </Link>

                      {/* Instructor / Author byline (exact syntax from screenshot: A Course By : Eshetu Melese) */}
                      <p className="mt-1.5 text-xs text-muted-foreground font-medium">
                        {isVideo ? (isAm ? 'መምህር፦ ' : 'A Course By : ') : (isAm ? 'አዘጋጅ፦ ' : 'Author : ')}
                        <span className="font-semibold text-foreground">
                          {resource.instructor || 'Hello Technology Academy'}
                        </span>
                      </p>

                      {/* Description */}
                      <p className="mt-2.5 text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-3 min-h-[3.6rem]">
                        {resource.description}
                      </p>

                      {/* 3-Column Metadata Row (exact visual from screenshot 2 & 3) */}
                      <div className="mt-4 border-t border-border/60 pt-3 grid grid-cols-3 gap-2 text-xs">
                        {/* Column 1: Level */}
                        <div className="flex flex-col">
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <BarChart3 className="size-3 text-sky-500" />
                            {isAm ? 'ደረጃ' : 'Level'}
                          </span>
                          <span className="font-semibold text-foreground text-xs mt-0.5 truncate">
                            {resource.level || (isAm ? 'ለሁሉም' : 'Everyone')}
                          </span>
                        </div>

                        {/* Column 2: Duration / Pages */}
                        <div className="flex flex-col">
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="size-3 text-amber-500" />
                            {isVideo ? (isAm ? 'ቆይታ' : 'Duration') : (isAm ? 'ገጾች' : 'Pages')}
                          </span>
                          <span className="font-semibold text-foreground text-xs mt-0.5 truncate">
                            {durationOrPages}
                          </span>
                        </div>

                        {/* Column 3: Activity */}
                        <div className="flex flex-col">
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <ListChecks className="size-3 text-emerald-500" />
                            {isAm ? 'ክፍል' : 'Activity'}
                          </span>
                          <span className="font-semibold text-foreground text-xs mt-0.5 truncate">
                            {activityCount}
                          </span>
                        </div>
                      </div>

                      {/* Full-Width Action Button linking to /library/[id] */}
                      <Link href={`/library/${resource.id}`} className="block w-full mt-4">
                        <Button
                          variant="outline"
                          className="w-full rounded-xl border-sky-500/40 text-sky-600 dark:text-sky-400 font-bold hover:bg-sky-500 hover:text-white transition-all duration-200"
                        >
                          {isBooksMode
                            ? (isAm ? 'መጽሐፉን ይግዙና ያንብቡ' : 'Buy Book & Read Online')
                            : (isAm ? 'በኦንላይን ይመዝገቡ (Enroll Online)' : 'Enroll Online & Get Started')}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed p-16 text-center">
            {isBooksMode ? (
              <BookOpen className="mx-auto size-10 text-muted-foreground" />
            ) : (
              <Video className="mx-auto size-10 text-muted-foreground" />
            )}
            <h2 className="mt-4 text-lg font-bold">
              {isBooksMode
                ? (isAm ? 'ምንም መጽሐፍ አልተገኘም' : 'No books available yet')
                : (isAm ? 'ምንም ኦንላይን ኮርስ አልተገኘም' : 'No online courses available yet')}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isBooksMode
                ? (isAm ? 'መጻሕፍት ሲታተሙ እዚህ ይታያሉ።' : 'Books will appear here once published by admin.')
                : (isAm ? 'ኦንላይን ኮርሶች ሲታተሙ እዚህ ይታያሉ።' : 'Courses will appear here once published.')}
            </p>
          </div>
        )}
      </main>


      {/* ── MODALS ── */}
      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onBuy={setPurchasingResource}
      />

      <DigitalPurchaseModal
        resource={purchasingResource as any}
        isOpen={Boolean(purchasingResource)}
        onClose={() => setPurchasingResource(null)}
      />
    </SiteShell>
  )
}
