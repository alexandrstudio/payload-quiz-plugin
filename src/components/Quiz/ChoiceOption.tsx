'use client'

import React from 'react'
import { cn } from '../../utilities'
import { Check, Circle, Square, CheckSquare } from 'lucide-react'

type Props = {
  id: string
  text: string
  isSelected: boolean
  isMultiple: boolean
  onClick: () => void
  disabled?: boolean
  showResult?: boolean
  isCorrect?: boolean
  className?: string
}

export function ChoiceOption({
  id,
  text,
  isSelected,
  isMultiple,
  onClick,
  disabled = false,
  showResult = false,
  isCorrect = false,
  className,
}: Props) {
  const Icon = isMultiple ? (isSelected ? CheckSquare : Square) : isSelected ? Check : Circle

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-start gap-4 p-4 rounded-xl border text-left transition-all',
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-border bg-card hover:border-foreground/30',
        disabled && 'cursor-not-allowed opacity-60',
        showResult && isCorrect && 'border-green-500 bg-green-50 dark:bg-green-900/20',
        showResult && isSelected && !isCorrect && 'border-red-500 bg-red-50 dark:bg-red-900/20',
        className,
      )}
    >
      <div
        className={cn(
          'shrink-0 size-6 rounded-full border-2 flex items-center justify-center',
          isSelected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/30',
          showResult && isCorrect && 'border-green-500 bg-green-500 text-white',
          showResult && isSelected && !isCorrect && 'border-red-500 bg-red-500 text-white',
        )}
      >
        {(isSelected || (showResult && isCorrect)) && <Check className="size-4" />}
      </div>
      <span className="flex-1 text-base">{text}</span>
    </button>
  )
}
