'use client'

import React, { useState } from 'react'
import { cn } from '../../utilities'
import { Check, X, ChevronDown, ChevronUp, Trophy, Clock, Target } from 'lucide-react'
import type { QuizResult, QuestionResult, RichTextRenderer } from './types'
import Link from 'next/link'

type Props = {
  result: QuizResult
  testSlug: string
  className?: string
  /** Optional custom component for rendering rich text explanations */
  RichTextComponent?: RichTextRenderer
}

export function QuizResults({ result, testSlug, className, RichTextComponent }: Props) {
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set())

  const toggleQuestion = (questionId: number) => {
    const newExpanded = new Set(expandedQuestions)
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId)
    } else {
      newExpanded.add(questionId)
    }
    setExpandedQuestions(newExpanded)
  }

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}m ${seconds}s`
  }

  return (
    <div className={cn('space-y-8', className)}>
      {/* Results Summary Card */}
      <div
        className={cn(
          'rounded-2xl p-8 text-center',
          result.passed
            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800',
        )}
      >
        <div className="mb-4">
          {result.passed ? (
            <Trophy className="size-16 mx-auto text-green-500" />
          ) : (
            <Target className="size-16 mx-auto text-red-500" />
          )}
        </div>

        <h2
          className={cn(
            'text-3xl font-bold mb-2',
            result.passed ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400',
          )}
        >
          {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
        </h2>

        <p className="text-lg text-muted-foreground mb-6">
          {result.passed
            ? 'You passed the test!'
            : `You need ${result.passMark}% to pass. Try again!`}
        </p>

        {/* Score Circle */}
        <div className="relative inline-flex items-center justify-center mb-6">
          <svg className="size-32">
            <circle
              className="text-muted stroke-current"
              strokeWidth="8"
              fill="transparent"
              r="56"
              cx="64"
              cy="64"
            />
            <circle
              className={cn(
                'stroke-current',
                result.passed ? 'text-green-500' : 'text-red-500',
              )}
              strokeWidth="8"
              strokeLinecap="round"
              fill="transparent"
              r="56"
              cx="64"
              cy="64"
              style={{
                strokeDasharray: `${2 * Math.PI * 56}`,
                strokeDashoffset: `${2 * Math.PI * 56 * (1 - result.score / 100)}`,
                transform: 'rotate(-90deg)',
                transformOrigin: '64px 64px',
              }}
            />
          </svg>
          <span className="absolute text-4xl font-bold">{result.score}%</span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
          <div className="bg-white dark:bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">{result.correctAnswers}</div>
            <div className="text-sm text-muted-foreground">Correct</div>
          </div>
          <div className="bg-white dark:bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-red-600">{result.incorrectAnswers}</div>
            <div className="text-sm text-muted-foreground">Incorrect</div>
          </div>
          <div className="bg-white dark:bg-card rounded-lg p-4">
            <div className="text-2xl font-bold text-muted-foreground">{result.unanswered}</div>
            <div className="text-sm text-muted-foreground">Unanswered</div>
          </div>
          <div className="bg-white dark:bg-card rounded-lg p-4">
            <div className="text-2xl font-bold flex items-center justify-center gap-1">
              <Clock className="size-5" />
              {formatTime(result.timeTaken)}
            </div>
            <div className="text-sm text-muted-foreground">Time Taken</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href={`/tests/${testSlug}/start`}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-colors"
        >
          Try Again
        </Link>
        <Link
          href="/tests"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-muted text-foreground font-medium rounded-xl hover:bg-muted/80 transition-colors"
        >
          Back to Tests
        </Link>
      </div>

      {/* Question Review */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Review Your Answers</h3>

        {result.questionResults.map((questionResult, index) => (
          <QuestionReview
            key={questionResult.questionId}
            questionResult={questionResult}
            index={index}
            isExpanded={expandedQuestions.has(questionResult.questionId)}
            onToggle={() => toggleQuestion(questionResult.questionId)}
            RichTextComponent={RichTextComponent}
          />
        ))}
      </div>
    </div>
  )
}

function QuestionReview({
  questionResult,
  index,
  isExpanded,
  onToggle,
  RichTextComponent,
}: {
  questionResult: QuestionResult
  index: number
  isExpanded: boolean
  onToggle: () => void
  RichTextComponent?: RichTextRenderer
}) {
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center gap-4 p-4 text-left transition-colors',
          isExpanded ? 'bg-muted' : 'bg-card hover:bg-muted/50',
        )}
      >
        <div
          className={cn(
            'flex-shrink-0 size-8 rounded-full flex items-center justify-center',
            questionResult.isCorrect
              ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
          )}
        >
          {questionResult.isCorrect ? <Check className="size-5" /> : <X className="size-5" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-sm text-muted-foreground mb-1">Question {index + 1}</div>
          <div className="font-medium truncate">{questionResult.question}</div>
        </div>

        {isExpanded ? (
          <ChevronUp className="size-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-5 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div className="p-4 border-t border-border space-y-4">
          {/* Question Text */}
          <p className="text-lg">{questionResult.question}</p>

          {/* Choices */}
          <div className="space-y-2">
            {questionResult.choices.map((choice) => (
              <div
                key={choice.id}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-lg border',
                  choice.isCorrect && 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800',
                  choice.wasSelected && !choice.isCorrect && 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
                  !choice.isCorrect && !choice.wasSelected && 'bg-muted/30 border-border',
                )}
              >
                <div
                  className={cn(
                    'flex-shrink-0 size-6 rounded-full flex items-center justify-center',
                    choice.isCorrect && 'bg-green-500 text-white',
                    choice.wasSelected && !choice.isCorrect && 'bg-red-500 text-white',
                    !choice.isCorrect && !choice.wasSelected && 'bg-muted',
                  )}
                >
                  {choice.isCorrect && <Check className="size-4" />}
                  {choice.wasSelected && !choice.isCorrect && <X className="size-4" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span>{choice.text}</span>
                    {choice.wasSelected && (
                      <span className="text-xs px-2 py-0.5 bg-muted rounded-full">Your answer</span>
                    )}
                    {choice.isCorrect && (
                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400 rounded-full">
                        Correct
                      </span>
                    )}
                  </div>
                  {choice.explanation && RichTextComponent && (
                    <div className="mt-2 text-sm text-muted-foreground">
                      <RichTextComponent data={choice.explanation} enableGutter={false} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* General Explanation */}
          {questionResult.explanation && RichTextComponent && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="font-medium text-blue-700 dark:text-blue-400 mb-2">Explanation</div>
              <div className="text-sm">
                <RichTextComponent data={questionResult.explanation} enableGutter={false} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
