'use client'

import React, { useRef, useCallback } from 'react'
import Link from 'next/link'
import { cn } from '../../utilities'
import type { TestCardProps, TestCardMedia } from './types'

/**
 * Default placeholder for when no MediaComponent is provided
 */
function DefaultMediaPlaceholder() {
  return <div className="h-48 bg-muted flex items-center justify-center" />
}

/**
 * TestCard component for displaying test information in a card format
 *
 * @example
 * ```tsx
 * import { TestCard } from '@/plugins/quiz/client'
 * import { Media } from '@/components/Media'
 *
 * <TestCard
 *   doc={test}
 *   MediaComponent={({ resource, size }) => (
 *     <Media resource={resource} size={size} />
 *   )}
 * />
 * ```
 */
export function TestCard({ doc, title: titleFromProps, className, MediaComponent }: TestCardProps) {
  const cardRef = useRef<HTMLElement>(null)
  const linkRef = useRef<HTMLAnchorElement>(null)

  // Handle card click to trigger the link
  const handleCardClick = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement
      // Don't trigger if clicking on a link or button
      if (target.tagName === 'A' || target.tagName === 'BUTTON') return
      linkRef.current?.click()
    },
    [],
  )

  const { slug, certificateType, meta, title, questionCount, timeLimit, passMark } = doc || {}
  const { description, image: metaImage } = meta || {}

  const titleToUse = titleFromProps || title
  const sanitizedDescription = description?.replace(/\s/g, ' ')
  const href = `/tests/${slug}`

  const certificateTitle =
    typeof certificateType === 'object' && certificateType ? certificateType?.shortName : undefined

  const hasImage = metaImage && typeof metaImage === 'object'

  return (
    <article
      className={cn(
        'border border-border rounded-lg overflow-hidden bg-card hover:cursor-pointer',
        className,
      )}
      ref={cardRef}
      onClick={handleCardClick}
    >
      <div className="relative w-full">
        {!hasImage && <DefaultMediaPlaceholder />}
        {hasImage && MediaComponent && (
          <MediaComponent resource={metaImage as TestCardMedia} size="33vw" />
        )}
        {hasImage && !MediaComponent && <DefaultMediaPlaceholder />}
      </div>
      <div className="p-4">
        {certificateTitle && (
          <div className="uppercase text-sm mb-2 text-muted-foreground font-medium">
            {certificateTitle}
          </div>
        )}
        {titleToUse && (
          <div className="prose">
            <h3>
              <Link className="not-prose" href={href} ref={linkRef}>
                {titleToUse}
              </Link>
            </h3>
          </div>
        )}
        {description && <div className="mt-2 text-muted-foreground">{sanitizedDescription}</div>}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {questionCount && (
            <span className="px-2 py-1 bg-muted rounded-md">{questionCount} questions</span>
          )}
          {timeLimit && <span className="px-2 py-1 bg-muted rounded-md">{timeLimit} min</span>}
          {passMark && <span className="px-2 py-1 bg-muted rounded-md">{passMark}% to pass</span>}
        </div>
      </div>
    </article>
  )
}
