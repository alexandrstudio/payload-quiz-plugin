'use client'

import React from 'react'
import { Clock } from 'lucide-react'
import { cn } from '../../utilities'

type Props = {
  timeRemaining: number
  className?: string
}

export function QuizTimer({ timeRemaining, className }: Props) {
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  const isLowTime = timeRemaining <= 60
  const isCriticalTime = timeRemaining <= 30

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-medium',
        isLowTime ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-muted',
        isCriticalTime && 'animate-pulse',
        className,
      )}
    >
      <Clock className="size-5" />
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  )
}
