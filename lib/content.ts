import prisma from '@/lib/prisma'
import { getFallbackCourseImage } from '@/lib/utils'
import {
  STATIC_COURSES,
  STATIC_COURSE_CATEGORIES,
  type PublicCourse,
} from '@/lib/courses-data'

export type { PublicCourse }

export type PublicLibraryItem = {
  id: string
  title: string
  subtitle?: string
  category: string
  description: string
  format: string
  level?: string
  status: string
  price: string
  priceETB: number
  priceDisplay?: string
  isFreeForTVET?: boolean
  pages?: string
  fileUrl?: string | null
  thumbnailUrl?: string | null
  instructor?: string
  instructorRole?: string
  rating?: number
  reviewCount?: number
  badgeText?: string
  skillsLearned?: string | null
  lessons?: any
  chapters?: any
}

function toStaticCourse(course: PublicCourse): PublicCourse {
  return {
    ...course,
    image:
      course.image && course.image.trim().length > 0
        ? course.image
        : getFallbackCourseImage(course.slug, course.category),
  }
}

export async function getPublishedCourses(): Promise<PublicCourse[]> {
  return STATIC_COURSES.map(toStaticCourse)
}

export async function getPublishedCourseBySlug(slug: string): Promise<PublicCourse | null> {
  const course = STATIC_COURSES.find((c) => c.slug === slug)
  return course ? toStaticCourse(course) : null
}

export async function getPublishedLibrary(): Promise<PublicLibraryItem[]> {
  try {
    const items = await prisma.libraryResource.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
    return (items || []).map((item: any) => ({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle ?? '',
      category: item.category,
      description: item.description ?? '',
      format: item.format ?? 'Technical Repair Manual',
      level: item.level ?? '',
      status: item.status,
      price: item.price ?? (item.priceETB ? `${item.priceETB} ETB` : 'Free'),
      priceETB: item.priceETB ?? 0,
      pages: item.pages ?? '',
      fileUrl: item.fileUrl ?? null,
      thumbnailUrl: item.thumbnailUrl ?? null,
      instructor: item.instructor ?? '',
      instructorRole: item.instructorRole ?? '',
      rating: item.rating ?? 4.9,
      reviewCount: item.reviewCount ?? 120,
      badgeText: item.badgeText ?? '',
      skillsLearned: item.skillsLearned ?? null,
      lessons: item.lessons ?? null,
      chapters: item.chapters ?? null,
    }))
  } catch (err: any) {
    console.warn('[Database query error in getPublishedLibrary]:', err?.message || err)
    return []
  }
}

export async function getPublishedLibraryItem(id: string): Promise<PublicLibraryItem | null> {
  try {
    const item = await prisma.libraryResource.findFirst({
      where: { id, published: true },
    })
    if (!item) return null
    return {
      id: item.id,
      title: item.title,
      subtitle: item.subtitle ?? '',
      category: item.category,
      description: item.description ?? '',
      format: item.format ?? 'Technical Repair Manual',
      level: item.level ?? '',
      status: item.status,
      price: item.price ?? (item.priceETB ? `${item.priceETB} ETB` : 'Free'),
      priceETB: item.priceETB ?? 0,
      pages: item.pages ?? '',
      fileUrl: item.fileUrl ?? null,
      thumbnailUrl: item.thumbnailUrl ?? null,
      instructor: item.instructor ?? '',
      instructorRole: item.instructorRole ?? '',
      rating: item.rating ?? 4.9,
      reviewCount: item.reviewCount ?? 120,
      badgeText: item.badgeText ?? '',
      skillsLearned: item.skillsLearned ?? null,
      lessons: item.lessons ?? null,
      chapters: item.chapters ?? null,
    }
  } catch (err: any) {
    console.warn('[Database query error in getPublishedLibraryItem]:', err?.message || err)
    return null
  }
}

export async function getCategoryNames(type: 'course' | 'library'): Promise<string[]> {
  if (type === 'course') {
    return STATIC_COURSE_CATEGORIES
  }
  try {
    const items = await prisma.category.findMany({
      where: { type },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    })
    return (items || []).map((item) => item.name)
  } catch (err: any) {
    console.warn('[Database query error in getCategoryNames]:', err?.message || err)
    return []
  }
}

export type PublicInstructor = {
  id: string
  name: string
  role: string
  experience: string
  bio: string
  specialties: string[]
  image: string
}

export async function getPublishedInstructors(): Promise<PublicInstructor[]> {
  try {
    const instructors = await prisma.instructor.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
    return (instructors || []).map((inst) => {
      let specialties: string[] = []
      try {
        const parsed = JSON.parse(inst.specialties)
        if (Array.isArray(parsed)) specialties = parsed.map(String)
      } catch {
        specialties = []
      }
      return {
        id: inst.id,
        name: inst.name,
        role: inst.role,
        experience: inst.experience || '',
        bio: inst.bio || '',
        specialties,
        image: inst.image || '',
      }
    })
  } catch (err: any) {
    console.warn('[Database query error in getPublishedInstructors]:', err?.message || err)
    return []
  }
}


