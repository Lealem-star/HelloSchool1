import type { Metadata } from 'next'
import { LibraryCatalog } from '@/components/catalog'
import { getCategoryNames, getPublishedLibrary } from '@/lib/content'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Technical Books & Diagnostic Manuals | Hello Technology Academy',
  description:
    'Purchase and read practical electronics repair manuals, circuit schematics, and component-level diagnostic books online. Instant access via Chapa in Ethiopia.',
}

export default async function BooksPage() {
  const [resources, categories] = await Promise.all([
    getPublishedLibrary(),
    getCategoryNames('library'),
  ])
  return <LibraryCatalog resources={resources} categories={categories} mode="books" />
}

