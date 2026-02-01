/**
 * Payload CMS Quiz Plugin
 *
 * A comprehensive quiz/test system for Payload CMS including:
 * - Collections: Questions, Tests, Certificate Types
 * - UI Components: Quiz interface, results, progress tracking
 * - i18n support with customizable translations
 *
 * @example
 * ```ts
 * // In payload.config.ts
 * import { quizPlugin } from 'payload-quiz-plugin'
 *
 * export default buildConfig({
 *   plugins: [
 *     quizPlugin({
 *       i18n: { enabled: true },
 *       admin: { group: 'Content' }
 *     })
 *   ]
 * })
 * ```
 *
 * For client components, use the /client export:
 * ```ts
 * import { QuizProvider, useQuiz } from 'payload-quiz-plugin/client'
 * ```
 */

// Plugin
export { quizPlugin, getQuizPluginConfig } from './plugin'

// Types
export type {
  QuizPluginConfig,
  QuizI18nConfig,
  QuizTranslations,
  QuizCollectionOverrides,
  QuizAdminConfig,
  ResolvedQuizPluginConfig,
} from './types'

// Collections (for advanced customization - server-only)
export { createCertificateTypesCollection } from './collections/CertificateTypes'
export { createQuestionsCollection } from './collections/Questions'
export { createTestsCollection } from './collections/Tests'

// Re-export client components for convenience (but prefer /client for client components)
export {
  QuizProvider,
  useQuiz,
  QuizTimer,
  QuizProgress,
  QuestionCard,
  ChoiceOption,
  QuizResults,
} from './components/Quiz'

// Component Types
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

// Utilities
export {
  createTranslator,
  getTranslations,
  hasLocale,
  getAvailableLocales,
  cn,
} from './utilities'

// Blocks
export {
  createTestsArchiveBlock,
  TestsArchiveBlock,
  type TestsArchiveBlockConfig,
} from './blocks'

// TestCard Component and Types
export { TestCard } from './components/TestCard'
export type {
  TestCardProps,
  TestCardData,
  TestCardMedia,
  TestCardMeta,
  TestCardCertificateType,
} from './components/TestCard'
