import '@testing-library/jest-dom'
import { vi } from 'vitest'

vi.mock('server-only', () => ({}))

// Suppress console.log/error in tests unless debugging
global.console.log = () => {}
global.console.error = (...args: unknown[]) => {
  // Allow genuine test errors to surface
  if (typeof args[0] === 'string' && args[0].includes('[ERROR]')) {
    process.stderr.write(args.join(' ') + '\n')
  }
}
