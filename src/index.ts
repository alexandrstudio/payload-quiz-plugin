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

// Component Types (types only, no runtime code)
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
} from './components/Quiz/types'

export type {
  TestCardProps,
  TestCardData,
  TestCardMedia,
  TestCardMeta,
  TestCardCertificateType,
} from './components/TestCard/types'

// Utilities (server-safe only)
export {
  createTranslator,
  getTranslations,
  hasLocale,
  getAvailableLocales,
} from './utilities'

// Blocks
export {
  createTestsArchiveBlock,
  TestsArchiveBlock,
  type TestsArchiveBlockConfig,
} from './blocks'

// NOTE: Client components (QuizProvider, useQuiz, TestCard, etc.) must be imported from
// 'payload-quiz-plugin/client' to ensure proper "use client" directive handling
