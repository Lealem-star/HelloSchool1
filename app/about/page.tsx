import { getPublishedInstructors } from '@/lib/content'
import { AboutPageClient } from '@/components/about-page-client'

export const revalidate = 60

export const metadata = {
  title: 'About Hello Technology Training | ሄሎ ቴክኖሎጂ ማሰልጠኛ',
  description:
    'Learn about ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training), Ethiopia’s accredited practical technical training academy.',
}

export default async function AboutPage() {
  const instructors = await getPublishedInstructors()
  return <AboutPageClient instructors={instructors} />
}
