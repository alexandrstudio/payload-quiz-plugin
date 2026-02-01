'use client'

import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react'
import type { QuizState, QuizAction, QuizQuestion, QuizResult, QuestionResult } from './types'

const initialState: QuizState = {
  status: 'loading',
  questions: [],
  currentQuestionIndex: 0,
  answers: new Map(),
  startTime: null,
  endTime: null,
  timeRemaining: 0,
}

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'SET_QUESTIONS':
      return {
        ...state,
        status: 'ready',
        questions: action.questions,
      }

    case 'START_QUIZ':
      return {
        ...state,
        status: 'in_progress',
        startTime: Date.now(),
        timeRemaining: action.timeLimit * 60,
      }

    case 'SELECT_ANSWER': {
      const newAnswers = new Map(state.answers)
      const currentAnswers = newAnswers.get(action.questionId) || []

      if (action.isMultiple) {
        if (!currentAnswers.includes(action.choiceId)) {
          newAnswers.set(action.questionId, [...currentAnswers, action.choiceId])
        }
      } else {
        newAnswers.set(action.questionId, [action.choiceId])
      }

      return {
        ...state,
        answers: newAnswers,
      }
    }

    case 'DESELECT_ANSWER': {
      const newAnswers = new Map(state.answers)
      const currentAnswers = newAnswers.get(action.questionId) || []
      newAnswers.set(
        action.questionId,
        currentAnswers.filter((id) => id !== action.choiceId),
      )

      return {
        ...state,
        answers: newAnswers,
      }
    }

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.min(
          state.currentQuestionIndex + 1,
          state.questions.length - 1,
        ),
      }

    case 'PREV_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
      }

    case 'GO_TO_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(0, Math.min(action.index, state.questions.length - 1)),
      }

    case 'TICK_TIMER':
      const newTimeRemaining = state.timeRemaining - 1
      if (newTimeRemaining <= 0) {
        return {
          ...state,
          status: 'completed',
          endTime: Date.now(),
          timeRemaining: 0,
        }
      }
      return {
        ...state,
        timeRemaining: newTimeRemaining,
      }

    case 'FINISH_QUIZ':
      return {
        ...state,
        status: 'completed',
        endTime: Date.now(),
      }

    default:
      return state
  }
}

type QuizContextType = {
  state: QuizState
  dispatch: React.Dispatch<QuizAction>
  currentQuestion: QuizQuestion | null
  isFirstQuestion: boolean
  isLastQuestion: boolean
  answeredCount: number
  selectAnswer: (choiceId: string) => void
  deselectAnswer: (choiceId: string) => void
  nextQuestion: () => void
  prevQuestion: () => void
  goToQuestion: (index: number) => void
  finishQuiz: () => void
  calculateResults: (passMark: number) => QuizResult
}

const QuizContext = createContext<QuizContextType | null>(null)

export function QuizProvider({
  children,
  questions,
  timeLimit,
}: {
  children: React.ReactNode
  questions: QuizQuestion[]
  timeLimit: number
}) {
  const [state, dispatch] = useReducer(quizReducer, initialState)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Always dispatch SET_QUESTIONS, even if empty, to move past 'loading' state
    dispatch({ type: 'SET_QUESTIONS', questions })
  }, [questions])

  useEffect(() => {
    if (state.status === 'in_progress' && state.timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        dispatch({ type: 'TICK_TIMER' })
      }, 1000)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [state.status, state.timeRemaining])

  const currentQuestion = state.questions[state.currentQuestionIndex] || null
  const isFirstQuestion = state.currentQuestionIndex === 0
  const isLastQuestion = state.currentQuestionIndex === state.questions.length - 1

  const answeredCount = state.answers.size

  const selectAnswer = useCallback(
    (choiceId: string) => {
      if (!currentQuestion) return
      const isMultiple = (currentQuestion.requiredAnswers || 1) > 1
      dispatch({
        type: 'SELECT_ANSWER',
        questionId: currentQuestion.id,
        choiceId,
        isMultiple,
      })
    },
    [currentQuestion],
  )

  const deselectAnswer = useCallback(
    (choiceId: string) => {
      if (!currentQuestion) return
      dispatch({
        type: 'DESELECT_ANSWER',
        questionId: currentQuestion.id,
        choiceId,
      })
    },
    [currentQuestion],
  )

  const nextQuestion = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' })
  }, [])

  const prevQuestion = useCallback(() => {
    dispatch({ type: 'PREV_QUESTION' })
  }, [])

  const goToQuestion = useCallback((index: number) => {
    dispatch({ type: 'GO_TO_QUESTION', index })
  }, [])

  const finishQuiz = useCallback(() => {
    dispatch({ type: 'FINISH_QUIZ' })
  }, [])

  const calculateResults = useCallback(
    (passMark: number): QuizResult => {
      const questionResults: QuestionResult[] = state.questions.map((question) => {
        const userAnswerIds = state.answers.get(question.id) || []
        const correctChoiceIds =
          question.choices
            ?.filter((choice) => choice.isCorrect)
            .map((choice) => choice.id || '') || []

        const isCorrect =
          userAnswerIds.length === correctChoiceIds.length &&
          userAnswerIds.every((id) => correctChoiceIds.includes(id)) &&
          correctChoiceIds.every((id) => userAnswerIds.includes(id))

        return {
          questionId: question.id,
          question: question.question,
          requiredAnswers: question.requiredAnswers || 1,
          isCorrect,
          userAnswers: userAnswerIds,
          correctAnswers: correctChoiceIds,
          choices:
            question.choices?.map((choice) => ({
              id: choice.id || '',
              text: choice.text,
              isCorrect: choice.isCorrect || false,
              wasSelected: userAnswerIds.includes(choice.id || ''),
              explanation: choice.explanation,
            })) || [],
          explanation: question.explanation,
        }
      })

      const correctAnswers = questionResults.filter((r) => r.isCorrect).length
      const unanswered = state.questions.length - state.answers.size
      const incorrectAnswers = state.questions.length - correctAnswers - unanswered
      const score = Math.round((correctAnswers / state.questions.length) * 100)
      const timeTaken = state.endTime && state.startTime ? state.endTime - state.startTime : 0

      return {
        totalQuestions: state.questions.length,
        correctAnswers,
        incorrectAnswers,
        unanswered,
        score,
        passed: score >= passMark,
        passMark,
        timeTaken,
        questionResults,
      }
    },
    [state.questions, state.answers, state.startTime, state.endTime],
  )

  return (
    <QuizContext.Provider
      value={{
        state,
        dispatch,
        currentQuestion,
        isFirstQuestion,
        isLastQuestion,
        answeredCount,
        selectAnswer,
        deselectAnswer,
        nextQuestion,
        prevQuestion,
        goToQuestion,
        finishQuiz,
        calculateResults,
      }}
    >
      {children}
    </QuizContext.Provider>
  )
}

export function useQuiz() {
  const context = useContext(QuizContext)
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider')
  }
  return context
}
