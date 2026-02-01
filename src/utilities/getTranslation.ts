import type { QuizTranslations, ResolvedQuizPluginConfig } from '../types'

// Import default translations
import defaultEn from '../translations/en.json'
import defaultDe from '../translations/de.json'

type NestedKeyOf<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? `${K}.${NestedKeyOf<T[K]>}` | K
          : K
        : never
    }[keyof T]
  : never

export type TranslationKey = NestedKeyOf<QuizTranslations>

// Default translations bundled with the plugin
const defaultTranslations: Record<string, QuizTranslations> = {
  en: defaultEn as QuizTranslations,
  de: defaultDe as QuizTranslations,
}

/**
 * Deep merge two objects, with source values overriding target values
 */
function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target }

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key]
      const targetValue = result[key]

      if (
        sourceValue &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        result[key] = deepMerge(
          targetValue as Record<string, unknown>,
          sourceValue as Record<string, unknown>,
        ) as T[Extract<keyof T, string>]
      } else if (sourceValue !== undefined) {
        result[key] = sourceValue as T[Extract<keyof T, string>]
      }
    }
  }

  return result
}

/**
 * Get a nested value from an object using a dot-notation path
 */
function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split('.')
  let current: unknown = obj

  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key]
    } else {
      return undefined
    }
  }

  return typeof current === 'string' ? current : undefined
}

/**
 * Replace placeholders in a string with values from a params object
 * Supports {key} syntax
 */
function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template

  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return params[key] !== undefined ? String(params[key]) : match
  })
}

/**
 * Create a translation function for a specific locale
 */
export function createTranslator(config: ResolvedQuizPluginConfig, locale?: string) {
  const effectiveLocale = config.i18n.enabled
    ? locale || config.i18n.defaultLocale
    : config.i18n.defaultLocale

  // Get base translations for this locale (from defaults)
  const baseTranslations = defaultTranslations[effectiveLocale] || defaultTranslations['en'] || {}

  // Get user-provided translations for this locale
  const userTranslations = config.i18n.translations?.[effectiveLocale] || {}

  // Merge user translations over base translations
  const mergedTranslations = deepMerge(
    baseTranslations as Record<string, unknown>,
    userTranslations as Record<string, unknown>,
  ) as QuizTranslations

  /**
   * Get a translation by key with optional interpolation
   * @param key - Dot-notation key (e.g., 'tests.title', 'questions.selectOne')
   * @param params - Optional parameters for interpolation
   * @param fallback - Fallback string if key not found
   */
  return function t(
    key: string,
    params?: Record<string, string | number>,
    fallback?: string,
  ): string {
    const value = getNestedValue(mergedTranslations as Record<string, unknown>, key)

    if (value) {
      return interpolate(value, params)
    }

    // Try English as final fallback
    if (effectiveLocale !== 'en') {
      const englishValue = getNestedValue(
        defaultTranslations['en'] as Record<string, unknown>,
        key,
      )
      if (englishValue) {
        return interpolate(englishValue, params)
      }
    }

    // Return fallback or the key itself
    return fallback || key
  }
}

/**
 * Get all merged translations for a locale (useful for passing to client components)
 */
export function getTranslations(
  config: ResolvedQuizPluginConfig,
  locale?: string,
): QuizTranslations {
  const effectiveLocale = config.i18n.enabled
    ? locale || config.i18n.defaultLocale
    : config.i18n.defaultLocale

  const baseTranslations = defaultTranslations[effectiveLocale] || defaultTranslations['en'] || {}
  const userTranslations = config.i18n.translations?.[effectiveLocale] || {}

  return deepMerge(
    baseTranslations as Record<string, unknown>,
    userTranslations as Record<string, unknown>,
  ) as QuizTranslations
}

/**
 * Check if a locale has translations available
 */
export function hasLocale(config: ResolvedQuizPluginConfig, locale: string): boolean {
  return !!(defaultTranslations[locale] || config.i18n.translations?.[locale])
}

/**
 * Get all available locales
 */
export function getAvailableLocales(config: ResolvedQuizPluginConfig): string[] {
  const locales = new Set<string>([
    ...Object.keys(defaultTranslations),
    ...Object.keys(config.i18n.translations || {}),
  ])
  return Array.from(locales)
}
