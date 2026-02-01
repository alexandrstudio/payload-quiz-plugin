import type { CollectionConfig } from 'payload'
import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'
import type { ResolvedQuizPluginConfig } from '../types'
import { revalidateTest, revalidateTestDelete } from './hooks/revalidateTest'

/**
 * Default access control - can be overridden via plugin config
 */
const defaultAccess = {
  create: () => true,
  delete: () => true,
  read: () => true,
  update: () => true,
}

export function createTestsCollection(config: ResolvedQuizPluginConfig): CollectionConfig {
  const { admin, collections, features } = config
  const overrides = collections.tests || {}

  const baseCollection: CollectionConfig = {
    slug: 'tests',
    access: defaultAccess,
    defaultPopulate: {
      title: true,
      slug: true,
      certificateType: true,
      meta: {
        image: true,
        description: true,
      },
    },
    admin: {
      defaultColumns: ['title', 'certificateType', 'questionCount', 'updatedAt'],
      useAsTitle: 'title',
      group: admin.group,
      ...overrides.admin,
    },
    fields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        localized: config.i18n.enabled,
        label: 'Test Title',
        admin: {
          description: 'Name of the test (e.g., "Professional Scrum Master Open")',
        },
      },
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Content',
            fields: [
              {
                name: 'heroImage',
                type: 'upload',
                relationTo: 'media',
                label: 'Hero Image',
              },
              {
                name: 'description',
                type: 'richText',
                editor: lexicalEditor({
                  features: ({ rootFeatures }) => {
                    return [
                      ...rootFeatures,
                      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                      FixedToolbarFeature(),
                      InlineToolbarFeature(),
                    ]
                  },
                }),
                localized: config.i18n.enabled,
                label: 'Description',
                admin: {
                  description: 'Welcome message and overview of the test',
                },
              },
              {
                name: 'instructions',
                type: 'richText',
                editor: lexicalEditor({
                  features: ({ rootFeatures }) => {
                    return [
                      ...rootFeatures,
                      HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
                      FixedToolbarFeature(),
                      InlineToolbarFeature(),
                    ]
                  },
                }),
                localized: config.i18n.enabled,
                label: 'Instructions',
                admin: {
                  description: 'Rules and instructions for taking the test',
                },
              },
            ],
          },
          {
            label: 'Settings',
            fields: [
              // Only include certificateType relationship if the feature is enabled
              ...(features.certificateTypes
                ? [
                    {
                      name: 'certificateType',
                      type: 'relationship' as const,
                      relationTo: 'certificate-types' as const,
                      required: true,
                      label: 'Certificate Type',
                      admin: {
                        description: 'Questions will be pulled from this certificate type',
                      },
                    },
                  ]
                : []),
              {
                type: 'row' as const,
                fields: [
                  {
                    name: 'questionCount',
                    type: 'number' as const,
                    required: true,
                    defaultValue: 30,
                    min: 1,
                    max: 100,
                    label: 'Number of Questions',
                    admin: {
                      description: 'How many questions to include in the test',
                      width: '33%',
                    },
                  },
                  {
                    name: 'timeLimit',
                    type: 'number' as const,
                    required: true,
                    defaultValue: 30,
                    min: 1,
                    max: 180,
                    label: 'Time Limit (minutes)',
                    admin: {
                      description: 'Time allowed to complete the test',
                      width: '33%',
                    },
                  },
                  {
                    name: 'passMark',
                    type: 'number' as const,
                    required: true,
                    defaultValue: 85,
                    min: 1,
                    max: 100,
                    label: 'Pass Mark (%)',
                    admin: {
                      description: 'Percentage needed to pass',
                      width: '33%',
                    },
                  },
                ],
              },
              {
                type: 'row' as const,
                fields: [
                  {
                    name: 'questionsPerPage',
                    type: 'number' as const,
                    defaultValue: 1,
                    min: 1,
                    max: 10,
                    label: 'Questions Per Page',
                    admin: {
                      description: 'Number of questions displayed at once',
                      width: '33%',
                    },
                  },
                  {
                    name: 'allowGoBack',
                    type: 'checkbox' as const,
                    defaultValue: true,
                    label: 'Allow Going Back',
                    admin: {
                      description: 'Allow users to revisit previous questions',
                      width: '33%',
                    },
                  },
                  {
                    name: 'requireAllAnswered',
                    type: 'checkbox' as const,
                    defaultValue: true,
                    label: 'Require All Answered',
                    admin: {
                      description: 'Require all questions to be answered before submitting',
                      width: '33%',
                    },
                  },
                ],
              },
            ],
          },
          {
            name: 'meta',
            label: 'SEO',
            fields: [
              OverviewField({
                titlePath: 'meta.title',
                descriptionPath: 'meta.description',
                imagePath: 'meta.image',
              }),
              MetaTitleField({
                hasGenerateFn: true,
              }),
              MetaImageField({
                relationTo: 'media',
              }),
              MetaDescriptionField({}),
              PreviewField({
                hasGenerateFn: true,
                titlePath: 'meta.title',
                descriptionPath: 'meta.description',
              }),
            ],
          },
        ],
      },
      {
        name: 'publishedAt',
        type: 'date',
        admin: {
          date: {
            pickerAppearance: 'dayAndTime',
          },
          position: 'sidebar',
        },
        hooks: {
          beforeChange: [
            ({ siblingData, value }) => {
              if (siblingData._status === 'published' && !value) {
                return new Date()
              }
              return value
            },
          ],
        },
      },
      slugField(),
      // Add any additional fields from overrides
      ...(overrides.fields || []),
    ],
    hooks: {
      afterChange: [revalidateTest],
      afterDelete: [revalidateTestDelete],
    },
    versions: {
      drafts: {
        autosave: {
          interval: 100,
        },
        schedulePublish: true,
      },
      maxPerDoc: 50,
    },
  }

  // Apply overrides but exclude slug which must not be changed
  const { slug: _slugOverride, ...safeOverrides } = overrides
  return { ...baseCollection, ...safeOverrides, slug: 'tests' }
}
