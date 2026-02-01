/**
 * Quiz Plugin - Client Components
 *
 * Use this import for client-side React components:
 * ```ts
 * import { QuizProvider, useQuiz, ... } from 'payload-quiz-plugin/client'
 * ```
 */

// Quiz UI Components
export {
  QuizProvider,
  useQuiz,
  QuizTimer,
  QuizProgress,
  QuestionCard,
  ChoiceOption,
  QuizResults,
} from './components/Quiz'

// Quiz Component Types
export type {
  QuizQuestion,
  QuizTest,
  QuizState,
  QuizAction,
  QuizResult,
  QuestionResult,
  QuizChoice,
  UserAnswer,
  RichTextData,
  RichTextRenderer,
} from './components/Quiz'

// TestCard Component
export { TestCard } from './components/TestCard'
export type {
  TestCardProps,
  TestCardData,
  TestCardMedia,
  TestCardMeta,
  TestCardCertificateType,
} from './components/TestCard'

// Utilities (client-safe)
export { cn } from './utilities'
