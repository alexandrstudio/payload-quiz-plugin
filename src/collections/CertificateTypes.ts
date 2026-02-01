import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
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

export function createCertificateTypesCollection(
  config: ResolvedQuizPluginConfig,
): CollectionConfig {
  const { admin, collections } = config
  const overrides = collections.certificateTypes || {}

  const baseCollection: CollectionConfig = {
    slug: 'certificate-types',
    access: defaultAccess,
    admin: {
      useAsTitle: 'title',
      defaultColumns: ['title', 'shortName', 'slug'],
      group: admin.group,
      ...overrides.admin,
    },
    fields: [
      {
        name: 'title',
        type: 'text',
        required: true,
        localized: config.i18n.enabled,
        label: 'Certificate Name',
        admin: {
          description: 'Full name of the certification (e.g., "Professional Scrum Master I")',
        },
      },
      {
        name: 'shortName',
        type: 'text',
        required: true,
        label: 'Short Name',
        admin: {
          description: 'Abbreviated name (e.g., "PSM-I")',
        },
      },
      {
        name: 'description',
        type: 'textarea',
        localized: config.i18n.enabled,
        admin: {
          description: 'Brief description of this certification',
        },
      },
      slugField(),
      // Add any additional fields from overrides
      ...(overrides.fields || []),
    ],
  }

  // Apply overrides but exclude slug which must not be changed
  const { slug: _slugOverride, ...safeOverrides } = overrides
  return { ...baseCollection, ...safeOverrides, slug: 'certificate-types' }
}
