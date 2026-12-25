/**
 * A new row id: 32 hex characters from `crypto.getRandomValues`.
 * (`crypto.randomUUID` needs a secure context, which a plain http dev host is not.)
 */
export function createRowId(): string {
  const randomBytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
