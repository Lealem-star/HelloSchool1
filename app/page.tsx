import { getPublishedCourses } from '@/lib/content'
import { HomePageClient } from '@/components/home-page-client'

export const revalidate = 60

export default async function HomePage() {
  const courses = await getPublishedCourses()

  return (
    <HomePageClient
      courses={courses}
    />
  )
}

