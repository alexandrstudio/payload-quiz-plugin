/**
 * Types for TestCard component
 * These are standalone and don't depend on generated payload-types
 */

/**
 * Media object structure (simplified)
 */
export type TestCardMedia = {
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  [key: string]: unknown
}

/**
 * Certificate type structure
 */
export type TestCardCertificateType = {
  id?: number | string
  shortName?: string | null
  title?: string | null
  [key: string]: unknown
}

/**
 * Test meta information
 */
export type TestCardMeta = {
  title?: string | null
  description?: string | null
  image?: TestCardMedia | number | string | null
}

/**
 * Data structure for a test card
 */
export type TestCardData = {
  id?: number | string
  slug?: string | null
  title?: string | null
  certificateType?: TestCardCertificateType | number | string | null
  meta?: TestCardMeta | null
  questionCount?: number | null
  timeLimit?: number | null
  passMark?: number | null
}

/**
 * Props for the TestCard component
 */
export type TestCardProps = {
  /** Test data to display */
  doc?: TestCardData
  /** Override title */
  title?: string
  /** Additional class names */
  className?: string
  /** Custom media renderer component */
  MediaComponent?: React.ComponentType<{
    resource: TestCardMedia
    size?: string
    fill?: boolean
    pictureClassName?: string
    imgClassName?: string
  }>
}
