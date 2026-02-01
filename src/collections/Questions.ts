import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { ResolvedQuizPluginConfig } from '../types'

/**
 * Default access control - can be overridden via plugin config
 */
const defaultAccess = {
  create: () => true,
  delete: () => true,
  read: () => true,
  update: () => true,
}

export function createQuestionsCollection(config: ResolvedQuizPluginConfig): CollectionConfig {
  const { admin, collections, features } = config
  const overrides = collections.questions || {}

  const baseCollection: CollectionConfig = {
    slug: 'questions',
    access: defaultAccess,
    admin: {
      useAsTitle: 'question',
      defaultColumns: ['question', 'certificateTypes', 'requiredAnswers', 'updatedAt'],
      group: admin.group,
      ...overrides.admin,
    },
    fields: [
      {
        name: 'question',
        type: 'textarea',
        required: true,
        localized: config.i18n.enabled,
        label: 'Question Text',
        admin: {
          description: 'The question to be asked',
        },
      },
      // Only include certificateTypes relationship if the feature is enabled
      ...(features.certificateTypes
        ? [
            {
              name: 'certificateTypes',
              type: 'relationship' as const,
              relationTo: 'certificate-types' as 'certificate-types',
              hasMany: true as const,
              required: true,
              label: 'Certificate Types',
              admin: {
                description: 'Which certifications this question applies to',
              },
            },
          ]
        : []),
      {
        name: 'requiredAnswers',
        type: 'number',
        required: true,
        defaultValue: 1,
        min: 1,
        admin: {
          description:
            'Number of correct answers the user must select. Use 1 for single choice/true-false, or higher for multiple choice.',
        },
        validate: (
          value: number | null | undefined,
          { siblingData }: { siblingData: Record<string, unknown> },
        ) => {
          if (!value || value < 1) {
            return 'Required answers must be at least 1'
          }
          const choices = siblingData?.choices as { isCorrect?: boolean }[] | undefined
          if (choices) {
            const correctCount = choices.filter((c) => c.isCorrect).length
            if (value > correctCount) {
              return `Required answers (${value}) cannot exceed the number of correct choices (${correctCount})`
            }
          }
          return true
        },
      },
      {
        name: 'choices',
        type: 'array',
        required: true,
        minRows: 2,
        maxRows: 6,
        labels: {
          singular: 'Choice',
          plural: 'Choices',
        },
        admin: {
          description: 'Answer choices for this question',
          initCollapsed: false,
        },
        fields: [
          {
            name: 'text',
            type: 'text',
            required: true,
            localized: config.i18n.enabled,
            label: 'Choice Text',
          },
          {
            name: 'isCorrect',
            type: 'checkbox',
            defaultValue: false,
            label: 'Correct Answer',
            admin: {
              description: 'Mark this choice as a correct answer',
            },
          },
          {
            name: 'explanation',
            type: 'richText',
            editor: lexicalEditor(),
            localized: config.i18n.enabled,
            label: 'Explanation',
            admin: {
              description: 'Explanation shown when this choice is selected (optional)',
            },
          },
        ],
      },
      {
        name: 'explanation',
        type: 'richText',
        editor: lexicalEditor(),
        localized: config.i18n.enabled,
        label: 'General Explanation',
        admin: {
          description: 'General explanation shown after answering (optional)',
        },
      },
      // Add any additional fields from overrides
      ...(overrides.fields || []),
    ],
  }

  // Apply overrides but exclude slug which must not be changed
  const { slug: _slugOverride, ...safeOverrides } = overrides
  return { ...baseCollection, ...safeOverrides, slug: 'questions' }
}
