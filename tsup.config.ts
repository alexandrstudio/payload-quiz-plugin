import { defineConfig } from 'tsup'

export default defineConfig([
  // Server entry (no 'use client' directive)
  {
    entry: {
      index: 'src/index.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    external: [
      'react',
      'react-dom',
      'next',
      'next/link',
      'next/cache',
      'payload',
      '@payloadcms/richtext-lexical',
      '@payloadcms/plugin-seo',
      '@payloadcms/plugin-seo/fields',
    ],
  },
  // Client entry (with 'use client' directive)
  {
    entry: {
      client: 'src/client.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false, // Don't clean to preserve index output
    external: [
      'react',
      'react-dom',
      'next',
      'next/link',
      'payload',
    ],
    esbuildOptions(options) {
      options.banner = {
        js: '"use client";',
      }
    },
  },
  // CLI entry
  {
    entry: {
      cli: 'src/cli/index.ts',
    },
    format: ['cjs'],
    dts: false,
    splitting: false,
    sourcemap: false,
    clean: false,
    shims: true,
    esbuildOptions(options) {
      options.banner = {
        js: '#!/usr/bin/env node',
      }
    },
  },
])
