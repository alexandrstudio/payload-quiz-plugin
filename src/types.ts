import type { CollectionConfig } from 'payload'

/**
 * Translation keys for the quiz plugin
 */
export interface QuizTranslations {
  tests?: {
    title?: string
    titleSingular?: string
    titlePlural?: string
    pageTitle?: string
    startButton?: string
    finishButton?: string
    nextButton?: string
    previousButton?: string
    noQuestionsAvailable?: string
    noQuestionsDescription?: string
    backToTests?: string
    questionsLabel?: string
    minutesLabel?: string
    passMarkLabel?: string
    beginTestDescription?: string
    showingRange?: string
    showingSingle?: string
    noResults?: string
  }
  questions?: {
    selectOne?: string
    selectMultiple?: string
    loading?: string
  }
  results?: {
    congratulations?: string
    keepPracticing?: string
    youPassed?: string
    needToPass?: string
    correct?: string
    incorrect?: string
    unanswered?: string
    timeTaken?: string
    tryAgain?: string
    backToTests?: string
    reviewAnswers?: string
    question?: string
    yourAnswer?: string
    correctAnswer?: string
    explanation?: string
  }
  timer?: {
    timeRemaining?: string
  }
  modal?: {
    unansweredTitle?: string
    unansweredDescription?: string
    continueTest?: string
    finishAnyway?: string
  }
}

/**
 * i18n configuration for the quiz plugin
 */
export interface QuizI18nConfig {
  /**
   * Enable i18n support. When false, uses defaultLocale translations only.
   * @default true
   */
  enabled?: boolean

  /**
   * Default locale to use when i18n is disabled or as fallback
   * @default 'en'
   */
  defaultLocale?: string

  /**
   * Custom translations that override or extend plugin defaults.
   * Keys are locale codes (e.g., 'en', 'de', 'fr')
   */
  translations?: Record<string, QuizTranslations>
}

/**
 * Collection customization options
 */
export interface QuizCollectionOverrides {
  /**
   * Override or extend the Questions collection config
   */
  questions?: Partial<CollectionConfig>

  /**
   * Override or extend the Tests collection config
   */
  tests?: Partial<CollectionConfig>

  /**
   * Override or extend the CertificateTypes collection config
   */
  certificateTypes?: Partial<CollectionConfig>
}

/**
 * Admin UI configuration
 */
export interface QuizAdminConfig {
  /**
   * Admin group name for quiz collections
   * @default 'Quiz'
   */
  group?: string
}

/**
 * Main plugin configuration
 */
export interface QuizPluginConfig {
  /**
   * i18n configuration
   */
  i18n?: QuizI18nConfig

  /**
   * Collection configuration overrides
   */
  collections?: QuizCollectionOverrides

  /**
   * Admin panel configuration
   */
  admin?: QuizAdminConfig

  /**
   * Enable or disable specific features
   */
  features?: {
    /**
     * Enable certificate types collection
     * @default true
     */
    certificateTypes?: boolean

    /**
     * Enable the tests archive block
     * @default true
     */
    testsArchiveBlock?: boolean
  }
}

/**
 * Resolved plugin configuration with all defaults applied
 */
export interface ResolvedQuizPluginConfig {
  i18n: Required<QuizI18nConfig>
  collections: QuizCollectionOverrides
  admin: Required<QuizAdminConfig>
  features: {
    certificateTypes: boolean
    testsArchiveBlock: boolean
  }
}
