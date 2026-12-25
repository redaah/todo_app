const REVOKE_DELAY_MS = 1000

/**
 * Starts a browser download of `text` named `fileName`: a Blob URL on a temporary
 * `<a download>` that is clicked and removed. The URL is revoked a second later, so slow
 * browsers still get the file. Throws when the browser refuses (the caller shows the error).
 */
export function downloadTextFile(fileName: string, text: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
  }
}
