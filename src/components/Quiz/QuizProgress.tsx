'use client'

import React from 'react'
import { cn } from '../../utilities'

type Props = {
  currentIndex: number
  totalQuestions: number
  answeredQuestions: Set<number>
  onQuestionClick?: (index: number) => void
  allowNavigation?: boolean
  className?: string
}

export function QuizProgress({
  currentIndex,
  totalQuestions,
  answeredQuestions,
  onQuestionClick,
  allowNavigation = true,
  className,
}: Props) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Question {currentIndex + 1} of {totalQuestions}
        </span>
        <span>{answeredQuestions.size} answered</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question dots for navigation */}
      {totalQuestions <= 30 && (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: totalQuestions }, (_, i) => {
            const isAnswered = answeredQuestions.has(i)
            const isCurrent = i === currentIndex

            return (
              <button
                key={i}
                onClick={() => allowNavigation && onQuestionClick?.(i)}
                disabled={!allowNavigation}
                className={cn(
                  'size-8 rounded-full text-xs font-medium transition-all',
                  isCurrent && 'ring-2 ring-primary ring-offset-2',
                  isAnswered
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                  allowNavigation && 'hover:opacity-80 cursor-pointer',
                  !allowNavigation && 'cursor-default',
                )}
                aria-label={`Go to question ${i + 1}`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
