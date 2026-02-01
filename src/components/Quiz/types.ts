/**
 * Quiz Plugin Types
 * These types are standalone and don't depend on generated payload-types
 */

/**
 * Rich text data structure (Lexical format)
 */
export type RichTextData = {
  root: {
    type: string
    children: unknown[]
    [key: string]: unknown
  }
  [key: string]: unknown
} | null

/**
 * Component for rendering rich text content
 * This allows projects to provide their own RichText component
 */
export type RichTextRenderer = React.ComponentType<{
  data: RichTextData
  enableGutter?: boolean
  className?: string
}>

/**
 * Choice option in a question
 */
export type QuizChoice = {
  id?: string | null
  text: string
  isCorrect?: boolean | null
  explanation?: RichTextData
}

/**
 * Question structure for the quiz
 */
export type QuizQuestion = {
  id: number
  question: string
  requiredAnswers?: number | null
  choices?: QuizChoice[] | null
  explanation?: RichTextData
}

/**
 * Test configuration
 */
export type QuizTest = {
  id?: number
  title: string
  slug?: string | null
  questionCount?: number | null
  timeLimit?: number | null
  passMark?: number | null
  questionsPerPage?: number | null
  allowGoBack?: boolean | null
  requireAllAnswered?: boolean | null
}

/**
 * User's answer to a question
 */
export type UserAnswer = {
  questionId: number
  selectedChoiceIds: string[]
}

/**
 * Quiz state for the reducer
 */
export type QuizState = {
  status: 'loading' | 'ready' | 'in_progress' | 'completed'
  questions: QuizQuestion[]
  currentQuestionIndex: number
  answers: Map<number, string[]>
  startTime: number | null
  endTime: number | null
  timeRemaining: number
}

/**
 * Actions for the quiz reducer
 */
export type QuizAction =
  | { type: 'SET_QUESTIONS'; questions: QuizQuestion[] }
  | { type: 'START_QUIZ'; timeLimit: number }
  | { type: 'SELECT_ANSWER'; questionId: number; choiceId: string; isMultiple: boolean }
  | { type: 'DESELECT_ANSWER'; questionId: number; choiceId: string }
  | { type: 'NEXT_QUESTION' }
  | { type: 'PREV_QUESTION' }
  | { type: 'GO_TO_QUESTION'; index: number }
  | { type: 'TICK_TIMER' }
  | { type: 'FINISH_QUIZ' }

/**
 * Result of the quiz
 */
export type QuizResult = {
  totalQuestions: number
  correctAnswers: number
  incorrectAnswers: number
  unanswered: number
  score: number
  passed: boolean
  passMark: number
  timeTaken: number
  questionResults: QuestionResult[]
}

/**
 * Result for a single question
 */
export type QuestionResult = {
  questionId: number
  question: string
  requiredAnswers: number
  isCorrect: boolean
  userAnswers: string[]
  correctAnswers: string[]
  choices: {
    id: string
    text: string
    isCorrect: boolean
    wasSelected: boolean
    explanation?: RichTextData
  }[]
  explanation?: RichTextData
}
