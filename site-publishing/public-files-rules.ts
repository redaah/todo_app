/** The only files allowed in public/: Vite publishes every file there to the site root. */
export const PUBLISHED_PUBLIC_FILES: readonly string[] = ['CNAME', 'health.json']

export interface PublicFilesError {
  errorCode: 'PUBLIC_FILES_NOT_PUBLISHABLE'
  message: string
  context: { unexpectedPaths: string[]; missingPaths: string[] }
}

export type PublicFilesCheckResult = { ok: true } | { ok: false; error: PublicFilesError }

function describePublicFilesProblem(unexpectedPaths: string[], missingPaths: string[]): string {
  const parts: string[] = []
  if (unexpectedPaths.length > 0) {
    parts.push(
      `public/ holds files that must not be published: ${unexpectedPaths.join(', ')}. ` +
        `Keep only ${PUBLISHED_PUBLIC_FILES.join(' and ')} there.`,
    )
  }
  if (missingPaths.length > 0) {
    parts.push(`public/ is missing required files: ${missingPaths.join(', ')}.`)
  }
  return parts.join(' ')
}

/**
 * Pre: paths are relative to public/, '/'-separated, with no leading './'.
 * Post: ok only when the set of paths is exactly PUBLISHED_PUBLIC_FILES
 * (case-sensitive; duplicates ignored). Otherwise the error names every
 * unexpected and every missing path, each list sorted.
 */
export function checkPublicFilesForPublishing(
  relativePaths: readonly string[],
): PublicFilesCheckResult {
  const givenPaths = new Set(relativePaths)
  const unexpectedPaths = [...givenPaths]
    .filter((path) => !PUBLISHED_PUBLIC_FILES.includes(path))
    .sort()
  const missingPaths = PUBLISHED_PUBLIC_FILES.filter((path) => !givenPaths.has(path)).sort()
  if (unexpectedPaths.length === 0 && missingPaths.length === 0) return { ok: true }
  return {
    ok: false,
    error: {
      errorCode: 'PUBLIC_FILES_NOT_PUBLISHABLE',
      message: describePublicFilesProblem(unexpectedPaths, missingPaths),
      context: { unexpectedPaths, missingPaths },
    },
  }
}
