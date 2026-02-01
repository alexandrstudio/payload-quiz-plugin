import type { Config, Plugin } from 'payload'
import type { QuizPluginConfig, ResolvedQuizPluginConfig } from './types'
import { createCertificateTypesCollection } from './collections/CertificateTypes'
import { createQuestionsCollection } from './collections/Questions'
import { createTestsCollection } from './collections/Tests'

/**
 * Resolve plugin configuration with defaults
 */
function resolveConfig(config: QuizPluginConfig = {}): ResolvedQuizPluginConfig {
  return {
    i18n: {
      enabled: config.i18n?.enabled ?? true,
      defaultLocale: config.i18n?.defaultLocale ?? 'en',
      translations: config.i18n?.translations ?? {},
    },
    collections: config.collections ?? {},
    admin: {
      group: config.admin?.group ?? 'Quiz',
    },
    features: {
      certificateTypes: config.features?.certificateTypes ?? true,
      testsArchiveBlock: config.features?.testsArchiveBlock ?? true,
    },
  }
}

/**
 * Quiz Plugin for Payload CMS
 *
 * Adds quiz/test functionality with:
 * - Questions collection with multiple choice support
 * - Tests collection with configurable settings
 * - Certificate Types collection for organizing questions
 * - Quiz UI components for the frontend
 *
 * @example
 * ```ts
 * import { quizPlugin } from 'payload-quiz-plugin'
 *
 * export default buildConfig({
 *   plugins: [
 *     quizPlugin({
 *       i18n: {
 *         enabled: true,
 *         translations: {
 *           fr: { tests: { title: 'Tests' } }
 *         }
 *       }
 *     })
 *   ]
 * })
 * ```
 */
export function quizPlugin(pluginConfig: QuizPluginConfig = {}): Plugin {
  const config = resolveConfig(pluginConfig)

  return (incomingConfig: Config): Config => {
    const collections = [...(incomingConfig.collections || [])]

    // Add Certificate Types collection if enabled
    if (config.features.certificateTypes) {
      collections.push(createCertificateTypesCollection(config))
    }

    // Add Questions collection
    collections.push(createQuestionsCollection(config))

    // Add Tests collection
    collections.push(createTestsCollection(config))

    return {
      ...incomingConfig,
      collections,
    }
  }
}

/**
 * Get the resolved plugin configuration
 * Useful for accessing translations and settings in components
 */
export function getQuizPluginConfig(
  pluginConfig: QuizPluginConfig = {},
): ResolvedQuizPluginConfig {
  return resolveConfig(pluginConfig)
}

export { resolveConfig }
