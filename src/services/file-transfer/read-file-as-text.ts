/** The text of a file the user picked. Rejects when the browser cannot read it. */
export function readFileAsText(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(reader.error ?? new Error('File could not be read'))
    reader.readAsText(file)
  })
}
