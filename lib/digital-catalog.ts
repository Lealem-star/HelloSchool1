type LessonItem = {
  id: string
  title: string
  duration: string
  videoUrl?: string
  summary: string
  keyTakeaways: string[]
  labExercise: string
  diagramUrl?: string
}

type ManualChapter = {
  id: string
  title: string
  pageRange: string
  summary: string
  sections: {
    heading: string
    body: string
    checkpoints?: string[]
    diagnosticTable?: { fault: string; symptom: string; multimeterReading: string; fix: string }[]
  }[]
  circuitNote?: string
}

export type DigitalResourceMeta = {
  id: string
  title: string
  subtitle: string
  category: string
  format: 'Video Masterclass' | 'Technical Repair Manual' | 'Schematic & Circuit Handbook' | 'Quick Reference Guide'
  priceETB: number
  priceDisplay: string
  isFreeForTVET: boolean
  level: string
  rating: number
  reviewCount: number
  instructor: string
  instructorRole: string
  language: string
  badgeText?: string
  description: string
  prerequisites: string[]
  skillsLearned: string[]
  lessons?: LessonItem[]
  chapters?: ManualChapter[]
  thumbnailUrl?: string | null
  pages?: string | null
}

export const DIGITAL_CATALOG: Record<string, DigitalResourceMeta> = {}
