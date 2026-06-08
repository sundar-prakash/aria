import 'server-only'

const ALGORITHM = 'AES-GCM'
const IV_LENGTH = 12 // 96-bit IV recommended for GCM
const KEY_LENGTH = 256

/**
 * Imports a 32-byte hex string as a CryptoKey for AES-256-GCM.
 * Throws if ARIA_ENCRYPTION_KEY is missing or invalid.
 */
async function getKey(): Promise<CryptoKey> {
  const keyHex = process.env.ARIA_ENCRYPTION_KEY
  if (!keyHex || keyHex.length !== 64) {
    throw new Error('ARIA_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)')
  }
  const keyBytes = Buffer.from(keyHex, 'hex')
  return crypto.subtle.importKey('raw', keyBytes, { name: ALGORITHM, length: KEY_LENGTH }, false, [
    'encrypt',
    'decrypt',
  ])
}

/**
 * Encrypts a plaintext string using AES-256-GCM.
 * Returns a base64-encoded string: iv(12 bytes) + ciphertext.
 *
 * @param plaintext - The string to encrypt (e.g. Gemini API key)
 * @returns Encrypted base64 string
 */
export async function encrypt(plaintext: string): Promise<string> {
  const key = await getKey()
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))
  const encoded = new TextEncoder().encode(plaintext)

  const ciphertext = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, key, encoded)

  const combined = new Uint8Array(IV_LENGTH + ciphertext.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(ciphertext), IV_LENGTH)

  return Buffer.from(combined).toString('base64')
}

/**
 * Decrypts a base64-encoded AES-256-GCM string back to plaintext.
 *
 * @param ciphertext - Base64 string (iv + ciphertext) from encrypt()
 * @returns Decrypted plaintext string
 */
export async function decrypt(ciphertext: string): Promise<string> {
  const key = await getKey()
  const combined = Buffer.from(ciphertext, 'base64')

  const iv = combined.slice(0, IV_LENGTH)
  const encrypted = combined.slice(IV_LENGTH)

  const decrypted = await crypto.subtle.decrypt({ name: ALGORITHM, iv }, key, encrypted)
  return new TextDecoder().decode(decrypted)
}
