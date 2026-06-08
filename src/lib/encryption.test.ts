import { describe, it, expect, beforeAll } from 'vitest'

beforeAll(() => {
  process.env.ARIA_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
})

import { encrypt, decrypt } from './encryption'

describe('Encryption utilities', () => {
  it('should encrypt and decrypt a string successfully', async () => {
    const originalText = 'AIzaSyTestKey1234567890'
    const encrypted = await encrypt(originalText)

    expect(encrypted).toBeDefined()
    expect(typeof encrypted).toBe('string')
    expect(encrypted).not.toBe(originalText)

    const decrypted = await decrypt(encrypted)
    expect(decrypted).toBe(originalText)
  })

  it('should generate different ciphertexts for the same plaintext due to random IV', async () => {
    const text = 'test-plaintext'
    const enc1 = await encrypt(text)
    const enc2 = await encrypt(text)

    expect(enc1).not.toBe(enc2)
  })

  it('should throw an error if ARIA_ENCRYPTION_KEY is missing or invalid length', async () => {
    const originalKey = process.env.ARIA_ENCRYPTION_KEY

    // Missing key
    delete process.env.ARIA_ENCRYPTION_KEY
    await expect(encrypt('test')).rejects.toThrow()

    // Invalid length
    process.env.ARIA_ENCRYPTION_KEY = 'short-key'
    await expect(encrypt('test')).rejects.toThrow()

    // Restore key
    process.env.ARIA_ENCRYPTION_KEY = originalKey
  })
})
