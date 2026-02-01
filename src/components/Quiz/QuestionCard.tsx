'use client'

import React from 'react'
import { cn } from '../../utilities'
import type { QuizQuestion } from './types'
import { ChoiceOption } from './ChoiceOption'

type Props = {
  question: QuizQuestion
  selectedChoiceIds: string[]
  onSelectChoice: (choiceId: string) => void
  onDeselectChoice: (choiceId: string) => void
  className?: string
}

export function QuestionCard({
  question,
  selectedChoiceIds,
  onSelectChoice,
  onDeselectChoice,
  className,
}: Props) {
  const requiredAnswers = question.requiredAnswers || 1
  const isMultiple = requiredAnswers > 1

  const handleChoiceClick = (choiceId: string) => {
    if (isMultiple) {
      if (selectedChoiceIds.includes(choiceId)) {
        onDeselectChoice(choiceId)
      } else {
        onSelectChoice(choiceId)
      }
    } else {
      onSelectChoice(choiceId)
    }
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Question Type Indicator */}
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'px-4 py-1 text-md font-normal rounded-xl',
            isMultiple
              ? 'bg-blue-600 text-blue-700 dark:bg-blue-800 dark:text-blue-200'
              : 'bg-green-600 text-green-200 dark:bg-green-800 dark:text-green-200',
          )}
        >
          {isMultiple ? `Select ${requiredAnswers} answers` : 'Select the best answer'}
        </span>
      </div>

      {/* Question Text */}
      <div className="prose dark:prose-invert max-w-none">
        <p className="py-8 text-2xl font-medium leading-relaxed">{question.question}</p>
      </div>

      {/* Choices */}
      <div className="space-y-3">
        {question.choices?.map((choice) => {
          const choiceId = choice.id || ''
          const isSelected = selectedChoiceIds.includes(choiceId)

          return (
            <ChoiceOption
              key={choiceId}
              id={choiceId}
              text={choice.text}
              isSelected={isSelected}
              isMultiple={isMultiple}
              onClick={() => handleChoiceClick(choiceId)}
            />
          )
        })}
      </div>
    </div>
  )
}
