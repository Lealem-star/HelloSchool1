import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getCurrentStudent } from '@/lib/student-auth'
import { DIGITAL_CATALOG } from '@/lib/digital-catalog'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const student = await getCurrentStudent()
    if (!student) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { resourceId, lessonId, progressOverride } = await req.json()
    if (!resourceId) {
      return NextResponse.json({ error: 'Missing resourceId' }, { status: 400 })
    }

    const existing = await (prisma as any).digitalPurchase.findUnique({
      where: {
        studentId_resourceId: {
          studentId: student.id,
          resourceId,
        },
      },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Resource not unlocked' }, { status: 404 })
    }

    let completed: string[] = []
    try {
      if (existing.completedLessons) {
        completed = typeof existing.completedLessons === 'string'
          ? JSON.parse(existing.completedLessons)
          : existing.completedLessons
      }
    } catch {
      completed = []
    }

    let progress = existing.progress || 0

    if (typeof progressOverride === 'number') {
      progress = Math.min(100, Math.max(0, Math.round(progressOverride)))
    } else if (lessonId === '__mark_all__') {
      progress = 100
    } else if (lessonId) {
      if (completed.includes(lessonId)) {
        completed = completed.filter((id) => id !== lessonId)
      } else {
        completed.push(lessonId)
      }

      // Calculate total activities/chapters
      let totalParts = DIGITAL_CATALOG[resourceId]?.lessons?.length || 0
      if (!totalParts) {
        try {
          const resItem = await (prisma as any).libraryResource.findUnique({
            where: { id: resourceId },
          })
          if (resItem?.lessons) {
            const parsed = typeof resItem.lessons === 'string' ? JSON.parse(resItem.lessons) : resItem.lessons
            if (Array.isArray(parsed)) {
              totalParts = parsed.reduce((sum: number, mod: any) => {
                if (Array.isArray(mod.lessons)) return sum + mod.lessons.length
                if (Array.isArray(mod.activities)) return sum + mod.activities.length
                return sum + 1
              }, 0)
            }
          } else if (resItem?.chapters) {
            const parsed = typeof resItem.chapters === 'string' ? JSON.parse(resItem.chapters) : resItem.chapters
            if (Array.isArray(parsed)) totalParts = parsed.length
          }
        } catch {}
      }
      if (!totalParts) totalParts = 20

      progress = Math.min(100, Math.round((completed.length / totalParts) * 100))
    }

    await (prisma as any).digitalPurchase.update({
      where: { id: existing.id },
      data: {
        completedLessons: JSON.stringify(completed),
        progress,
      },
    })

    return NextResponse.json({
      success: true,
      completed,
      progress,
    })
  } catch (error: any) {
    console.error('Error updating progress:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
