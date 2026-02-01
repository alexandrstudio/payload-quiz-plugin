import { existsSync, mkdirSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { createInterface } from 'readline'

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
})

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim())
    })
  })
}

async function main() {
  console.log('\n🎯 Payload Quiz Plugin - Route Generator\n')
  console.log('This will create the necessary route files for your quiz/tests pages.\n')

  // Get the app directory
  let appDir = await ask('📁 Path to your app directory (default: src/app): ')
  if (!appDir) appDir = 'src/app'

  // Check if using route groups
  const useRouteGroup = await ask('📂 Are you using a route group like (frontend)? (y/N): ')
  let routeGroupPath = ''
  if (useRouteGroup.toLowerCase() === 'y') {
    routeGroupPath = await ask('   Route group name (default: (frontend)): ')
    if (!routeGroupPath) routeGroupPath = '(frontend)'
  }

  // Check if using locales
  const useLocale = await ask('🌐 Are you using locale routing like [locale]? (y/N): ')
  let localePath = ''
  if (useLocale.toLowerCase() === 'y') {
    localePath = await ask('   Locale param name (default: [locale]): ')
    if (!localePath) localePath = '[locale]'
  }

  // Build the base path
  const basePath = join(
    process.cwd(),
    appDir,
    routeGroupPath,
    localePath,
    'tests',
  )

  console.log(`\n📍 Will create files in: ${basePath}\n`)

  const confirm = await ask('Continue? (Y/n): ')
  if (confirm.toLowerCase() === 'n') {
    console.log('Aborted.')
    rl.close()
    process.exit(0)
  }

  // Create directories
  const dirs = [
    basePath,
    join(basePath, '[slug]'),
    join(basePath, '[slug]', 'start'),
    join(basePath, '[slug]', 'results'),
  ]

  for (const dir of dirs) {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true })
      console.log(`✅ Created directory: ${dir}`)
    }
  }

  // Determine import paths based on locale usage
  const hasLocale = useLocale.toLowerCase() === 'y'

  // Write template files
  const templates = getTemplates(hasLocale)

  const files = [
    { path: join(basePath, 'page.tsx'), content: templates.testsListPage },
    { path: join(basePath, '[slug]', 'page.tsx'), content: templates.testDetailPage },
    { path: join(basePath, '[slug]', 'start', 'page.tsx'), content: templates.quizStartPage },
    { path: join(basePath, '[slug]', 'start', 'QuizClient.tsx'), content: templates.quizClient },
    { path: join(basePath, '[slug]', 'results', 'page.tsx'), content: templates.resultsPage },
  ]

  for (const file of files) {
    if (existsSync(file.path)) {
      const overwrite = await ask(`⚠️  ${file.path} already exists. Overwrite? (y/N): `)
      if (overwrite.toLowerCase() !== 'y') {
        console.log(`   Skipped: ${file.path}`)
        continue
      }
    }
    writeFileSync(file.path, file.content)
    console.log(`✅ Created: ${file.path}`)
  }

  console.log('\n🎉 Done! Your quiz routes have been created.\n')
  console.log('Next steps:')
  console.log('1. Review and customize the generated files')
  console.log('2. Add your own styling and components (Media, RichText, etc.)')
  console.log('3. Update imports to match your project structure')
  console.log('4. Run your development server to test\n')

  rl.close()
}

function getTemplates(hasLocale: boolean) {
  const localeType = hasLocale ? 'string' : 'undefined'
  const localeParam = hasLocale ? "locale = 'en'" : ''
  const localeArg = hasLocale ? 'locale,' : ''

  return {
    testsListPage: `import type { Metadata } from 'next/types'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import Link from 'next/link'
import React from 'react'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{
    ${hasLocale ? 'locale: string' : ''}
  }>
}

export default async function TestsPage({ params: paramsPromise }: Args) {
  ${hasLocale ? "const { locale = 'en' } = await paramsPromise" : ''}
  const payload = await getPayload({ config: configPromise })

  const tests = await payload.find({
    collection: 'tests',
    depth: 1,
    limit: 12,
    ${hasLocale ? 'locale,' : ''}
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      certificateType: true,
      meta: true,
      questionCount: true,
      timeLimit: true,
      passMark: true,
    },
  })

  return (
    <div className="container py-24">
      <h1 className="text-4xl font-bold mb-8">Practice Tests</h1>
      <p className="text-gray-600 mb-12 max-w-2xl">
        Prepare for your certification with our practice tests. Each test simulates
        the real exam experience with timed questions and instant feedback.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.docs.map((test) => (
          <Link
            key={test.id}
            href={\`/tests/\${test.slug}\`}
            className="block p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow"
          >
            <h2 className="text-xl font-semibold mb-2">{test.title}</h2>
            <div className="text-sm text-gray-500 space-y-1">
              <p>{test.questionCount} questions</p>
              <p>{test.timeLimit} minutes</p>
              <p>Pass mark: {test.passMark}%</p>
            </div>
          </Link>
        ))}
      </div>

      {tests.totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {/* Add your pagination component here */}
        </div>
      )}
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Practice Tests',
    description: 'Prepare for your certification with our practice tests.',
  }
}
`,

    testDetailPage: `import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

type Args = {
  params: Promise<{
    ${hasLocale ? 'locale: string' : ''}
    slug?: string
  }>
}

export default async function TestDetailPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise

  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  if (!test) {
    notFound()
  }

  const certificateType =
    typeof test.certificateType === 'object' ? test.certificateType : undefined

  return (
    <article className="container py-24">
      {/* Certificate Type Badge */}
      {certificateType && (
        <span className="inline-block px-4 py-2 text-sm font-medium bg-blue-100 text-blue-800 rounded-full mb-4">
          {certificateType.shortName}
        </span>
      )}

      <h1 className="text-4xl font-bold mb-6">{test.title}</h1>

      {/* Test Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8 max-w-md">
        <div className="bg-gray-100 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold">{test.questionCount}</div>
          <div className="text-sm text-gray-600">Questions</div>
        </div>
        <div className="bg-gray-100 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold">{test.timeLimit}</div>
          <div className="text-sm text-gray-600">Minutes</div>
        </div>
        <div className="bg-gray-100 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold">{test.passMark}%</div>
          <div className="text-sm text-gray-600">Pass Mark</div>
        </div>
      </div>

      {/* Description - Add your RichText component here */}
      {test.description && (
        <div className="prose max-w-none mb-8">
          {/* <RichText data={test.description} /> */}
          <p className="text-gray-600">Test description goes here</p>
        </div>
      )}

      {/* Start Button */}
      <Link
        href={\`/tests/\${test.slug}/start\`}
        className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        Start Test →
      </Link>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise
  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  return {
    title: test?.title || 'Test Not Found',
    description: test ? \`Take the \${test.title} practice test\` : undefined,
  }
}

const queryTestBySlug = cache(
  async ({ slug, ${hasLocale ? 'locale, ' : ''}draft }: { slug: string; ${hasLocale ? 'locale: string; ' : ''}draft: boolean }) => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'tests',
      draft,
      limit: 1,
      ${hasLocale ? 'locale,' : ''}
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: { equals: slug },
      },
    })

    return result.docs?.[0] || null
  },
)
`,

    quizStartPage: `import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { notFound } from 'next/navigation'
import { QuizClient } from './QuizClient'

type Args = {
  params: Promise<{
    ${hasLocale ? 'locale: string' : ''}
    slug?: string
  }>
}

export default async function QuizStartPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise

  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  if (!test) {
    notFound()
  }

  const certificateTypeId =
    typeof test.certificateType === 'object' ? test.certificateType.id : test.certificateType

  const questions = await queryQuestionsByCertificateType({
    certificateTypeId,
    ${hasLocale ? 'locale,' : ''}
    limit: (test.questionCount || 30) * 2,
  })

  return (
    <div className="py-24">
      <QuizClient
        questions={questions}
        test={{
          slug: test.slug,
          title: test.title,
          timeLimit: test.timeLimit || 30,
          passMark: test.passMark || 85,
          questionCount: test.questionCount || 30,
          allowGoBack: test.allowGoBack ?? true,
          requireAllAnswered: test.requireAllAnswered ?? true,
        }}
      />
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise
  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  return {
    title: test ? \`\${test.title} | Quiz\` : 'Quiz',
    description: test ? \`Take the \${test.title} practice test\` : undefined,
  }
}

const queryTestBySlug = cache(
  async ({ slug, ${hasLocale ? 'locale, ' : ''}draft }: { slug: string; ${hasLocale ? 'locale: string; ' : ''}draft: boolean }) => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'tests',
      draft,
      limit: 1,
      ${hasLocale ? 'locale,' : ''}
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: { equals: slug },
      },
    })

    return result.docs?.[0] || null
  },
)

const queryQuestionsByCertificateType = cache(
  async ({
    certificateTypeId,
    ${hasLocale ? 'locale,' : ''}
    limit,
  }: {
    certificateTypeId: number
    ${hasLocale ? 'locale: string' : ''}
    limit: number
  }) => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'questions',
      limit,
      ${hasLocale ? 'locale,' : ''}
      overrideAccess: false,
      pagination: false,
      where: {
        certificateTypes: {
          contains: certificateTypeId,
        },
      },
      select: {
        id: true,
        question: true,
        requiredAnswers: true,
        choices: true,
        explanation: true,
      },
    })

    return result.docs
  },
)
`,

    quizClient: `'use client'

import React, { useState, useMemo, useEffect } from 'react'
import {
  QuizProvider,
  useQuiz,
  QuizTimer,
  QuizProgress,
  QuestionCard,
  QuizResults,
  type QuizQuestion,
  type QuizResult,
} from 'payload-quiz-plugin/client'

type Props = {
  questions: QuizQuestion[]
  test: {
    slug: string
    title: string
    timeLimit: number
    passMark: number
    questionCount: number
    allowGoBack: boolean
    requireAllAnswered: boolean
  }
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function QuizClient({ questions: rawQuestions, test }: Props) {
  const shuffledQuestions = useMemo(() => {
    const shuffled = shuffleArray(rawQuestions)
    return shuffled.slice(0, test.questionCount).map((q) => ({
      ...q,
      choices: shuffleArray(q.choices || []),
    }))
  }, [rawQuestions, test.questionCount])

  return (
    <QuizProvider questions={shuffledQuestions} timeLimit={test.timeLimit}>
      <QuizContent test={test} />
    </QuizProvider>
  )
}

function QuizContent({ test }: { test: Props['test'] }) {
  const {
    state,
    dispatch,
    currentQuestion,
    isFirstQuestion,
    isLastQuestion,
    answeredCount,
    selectAnswer,
    deselectAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    finishQuiz,
    calculateResults,
  } = useQuiz()

  const [showConfirmFinish, setShowConfirmFinish] = useState(false)
  const [result, setResult] = useState<QuizResult | null>(null)

  const currentAnswers = currentQuestion ? state.answers.get(currentQuestion.id) || [] : []

  const answeredQuestionIndices = useMemo(() => {
    const indices = new Set<number>()
    state.questions.forEach((q, i) => {
      if (state.answers.has(q.id) && (state.answers.get(q.id)?.length || 0) > 0) {
        indices.add(i)
      }
    })
    return indices
  }, [state.questions, state.answers])

  const unansweredCount = state.questions.length - answeredCount

  // Auto-finish when time runs out
  useEffect(() => {
    if (state.status === 'completed' && !result) {
      const quizResult = calculateResults(test.passMark)
      setResult(quizResult)
    }
  }, [state.status, result, calculateResults, test.passMark])

  const handleStartQuiz = () => {
    dispatch({ type: 'START_QUIZ', timeLimit: test.timeLimit })
  }

  const handleFinishQuiz = () => {
    if (test.requireAllAnswered && unansweredCount > 0) {
      setShowConfirmFinish(true)
      return
    }
    completeQuiz()
  }

  const completeQuiz = () => {
    finishQuiz()
    const quizResult = calculateResults(test.passMark)
    setResult(quizResult)
  }

  // Results screen
  if (state.status === 'completed' && result) {
    return (
      <div className="container max-w-4xl py-8">
        <QuizResults result={result} testSlug={test.slug} />
      </div>
    )
  }

  // Loading screen
  if (state.status === 'loading') {
    return (
      <div className="container max-w-4xl py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Loading questions...</p>
          </div>
        </div>
      </div>
    )
  }

  // No questions screen
  if (state.status === 'ready' && state.questions.length === 0) {
    return (
      <div className="container max-w-2xl py-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">No Questions Available</h1>
          <p className="text-gray-500 mb-6">
            There are no questions available for this test. Please check that the test is properly
            configured with a certificate type that has associated questions.
          </p>
          <a
            href="/tests"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            ← Back to Tests
          </a>
        </div>
      </div>
    )
  }

  // Ready to start screen
  if (state.status === 'ready') {
    return (
      <div className="container max-w-2xl py-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <h1 className="text-3xl font-bold mb-4">{test.title}</h1>
          <p className="text-gray-500 mb-8">
            You are about to start a timed test. Once you begin, the timer will start and cannot be
            paused.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="text-2xl font-bold">{state.questions.length}</div>
              <div className="text-sm text-gray-500">Questions</div>
            </div>
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="text-2xl font-bold">{test.timeLimit}</div>
              <div className="text-sm text-gray-500">Minutes</div>
            </div>
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="text-2xl font-bold">{test.passMark}%</div>
              <div className="text-sm text-gray-500">Pass Mark</div>
            </div>
          </div>

          <button
            onClick={handleStartQuiz}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors text-lg"
          >
            Begin Test →
          </button>
        </div>
      </div>
    )
  }

  // Quiz in progress
  return (
    <div className="container max-w-4xl py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <h1 className="text-xl font-semibold">{test.title}</h1>
        <QuizTimer timeRemaining={state.timeRemaining} />
      </div>

      {/* Progress */}
      <QuizProgress
        currentIndex={state.currentQuestionIndex}
        totalQuestions={state.questions.length}
        answeredQuestions={answeredQuestionIndices}
        onQuestionClick={goToQuestion}
        allowNavigation={test.allowGoBack}
        className="mb-8"
      />

      {/* Question Card */}
      {currentQuestion && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 mb-8">
          <QuestionCard
            question={currentQuestion}
            selectedChoiceIds={currentAnswers}
            onSelectChoice={selectAnswer}
            onDeselectChoice={deselectAnswer}
          />
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={prevQuestion}
          disabled={isFirstQuestion || !test.allowGoBack}
          className={\`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors \${
            isFirstQuestion || !test.allowGoBack
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }\`}
        >
          ← Previous
        </button>

        <div className="flex items-center gap-4">
          {!isLastQuestion ? (
            <button
              onClick={nextQuestion}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleFinishQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Finish Test
            </button>
          )}
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirmFinish && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-md w-full">
            <h2 className="text-xl font-semibold mb-4">Unanswered Questions</h2>
            <p className="text-gray-500 mb-6">
              You have {unansweredCount} unanswered question{unansweredCount > 1 ? 's' : ''}. Are you
              sure you want to finish the test?
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirmFinish(false)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Continue Test
              </button>
              <button
                onClick={completeQuiz}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Finish Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
`,

    resultsPage: `import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

type Args = {
  params: Promise<{
    ${hasLocale ? 'locale: string' : ''}
    slug?: string
  }>
}

export default async function ResultsPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise

  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  if (!test) {
    notFound()
  }

  return (
    <div className="container max-w-2xl py-24">
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">No Results Available</h1>
        <p className="text-gray-500 mb-8">
          Quiz results are calculated and displayed immediately after completing the test. Results
          are not stored and cannot be accessed later.
        </p>
        <p className="text-gray-500 mb-8">
          Want to take the test? Start a new attempt below.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href={\`/tests/\${test.slug}/start\`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Test →
          </Link>
          <Link
            href={\`/tests/\${test.slug}\`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            View Test Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { isEnabled: draft } = await draftMode()
  const { ${hasLocale ? "locale = 'en', " : ''}slug = '' } = await paramsPromise
  const test = await queryTestBySlug({ slug, ${hasLocale ? 'locale, ' : ''}draft })

  return {
    title: test ? \`\${test.title} | Results\` : 'Results',
    description: test ? \`Results for \${test.title} practice test\` : undefined,
  }
}

const queryTestBySlug = cache(
  async ({ slug, ${hasLocale ? 'locale, ' : ''}draft }: { slug: string; ${hasLocale ? 'locale: string; ' : ''}draft: boolean }) => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'tests',
      draft,
      limit: 1,
      ${hasLocale ? 'locale,' : ''}
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: { equals: slug },
      },
    })

    return result.docs?.[0] || null
  },
)
`,
  }
}

main().catch(console.error)
