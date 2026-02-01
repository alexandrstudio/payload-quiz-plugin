import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

// Using a generic type since we can't import the specific Test type from payload-types
// which is generated and project-specific
type TestDoc = {
  id: string | number
  _status?: string
  slug?: string
  [key: string]: unknown
}

export const revalidateTest: CollectionAfterChangeHook<TestDoc> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/tests/${doc.slug}`

      payload.logger.info(`Revalidating test at path: ${path}`)

      revalidatePath(path)
      revalidateTag('tests-sitemap', 'max')
    }

    // If the test was previously published, we need to revalidate the old path
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath = `/tests/${previousDoc.slug}`

      payload.logger.info(`Revalidating old test at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidateTag('tests-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateTestDelete: CollectionAfterDeleteHook<TestDoc> = ({
  doc,
  req: { context },
}) => {
  if (!context.disableRevalidate) {
    const path = `/tests/${doc?.slug}`

    revalidatePath(path)
    revalidateTag('tests-sitemap', 'max')
  }

  return doc
}
