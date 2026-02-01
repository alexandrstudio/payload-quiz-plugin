import type { Block } from 'payload'
import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { ResolvedQuizPluginConfig } from '../../types'

export type TestsArchiveBlockConfig = {
  /** Override the block slug */
  slug?: string
  /** Override labels */
  labels?: {
    singular?: string
    plural?: string
  }
  /** Additional fields to add to the block */
  additionalFields?: Block['fields']
}

/**
 * Creates the TestsArchiveBlock configuration
 * This block allows displaying a grid of tests filtered by certificate type
 */
export function createTestsArchiveBlock(
  pluginConfig: ResolvedQuizPluginConfig,
  blockConfig: TestsArchiveBlockConfig = {},
): Block {
  const { features } = pluginConfig
  const { slug = 'testsArchive', labels, additionalFields = [] } = blockConfig

  return {
    slug,
    interfaceName: 'TestsArchiveBlock',
    labels: {
      singular: labels?.singular ?? 'Tests Archive',
      plural: labels?.plural ?? 'Tests Archives',
    },
    fields: [
      {
        name: 'introContent',
        type: 'richText',
        editor: lexicalEditor({
          features: ({ rootFeatures }) => {
            return [
              ...rootFeatures,
              HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
              FixedToolbarFeature(),
              InlineToolbarFeature(),
            ]
          },
        }),
        label: 'Intro Content',
        localized: pluginConfig.i18n.enabled,
      },
      {
        name: 'populateBy',
        type: 'select',
        defaultValue: 'collection',
        options: [
          {
            label: 'Collection',
            value: 'collection',
          },
          {
            label: 'Individual Selection',
            value: 'selection',
          },
        ],
      },
      // Only include certificateTypes filter if the feature is enabled
      ...(features.certificateTypes
        ? [
            {
              name: 'certificateTypes',
              type: 'relationship' as const,
              relationTo: 'certificate-types' as 'certificate-types',
              hasMany: true as const,
              label: 'Certificate Types To Show',
              admin: {
                condition: (_: unknown, siblingData: { populateBy?: string }) =>
                  siblingData.populateBy === 'collection',
              },
            },
          ]
        : []),
      {
        name: 'limit',
        type: 'number',
        admin: {
          condition: (_, siblingData) => siblingData.populateBy === 'collection',
          step: 1,
        },
        defaultValue: 10,
        label: 'Limit',
      },
      {
        name: 'selectedDocs',
        type: 'relationship',
        relationTo: 'tests' as 'tests',
        hasMany: true,
        label: 'Selection',
        admin: {
          condition: (_, siblingData) => siblingData.populateBy === 'collection',
        },
      },
      ...additionalFields,
    ],
  }
}

/**
 * Default TestsArchive block for quick setup
 * Uses default plugin configuration
 */
export const TestsArchiveBlock: Block = {
  slug: 'testsArchive',
  interfaceName: 'TestsArchiveBlock',
  labels: {
    singular: 'Tests Archive',
    plural: 'Tests Archives',
  },
  fields: [
    {
      name: 'introContent',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: 'Intro Content',
      localized: true,
    },
    {
      name: 'populateBy',
      type: 'select',
      defaultValue: 'collection',
      options: [
        {
          label: 'Collection',
          value: 'collection',
        },
        {
          label: 'Individual Selection',
          value: 'selection',
        },
      ],
    },
    {
      name: 'certificateTypes',
      type: 'relationship',
      relationTo: 'certificate-types' as 'certificate-types',
      hasMany: true,
      label: 'Certificate Types To Show',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'collection',
      },
    },
    {
      name: 'limit',
      type: 'number',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'collection',
        step: 1,
      },
      defaultValue: 10,
      label: 'Limit',
    },
    {
      name: 'selectedDocs',
      type: 'relationship',
      relationTo: 'tests' as 'tests',
      hasMany: true,
      label: 'Selection',
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === 'selection',
      },
    },
  ],
}
