/**
 * Test Setup and Configuration
 */

import { setupLocalStorageMock } from './mocks/localStorage'

// Setup localStorage mock
setupLocalStorageMock()

// Mock window.dispatchEvent
global.window = {
  ...global.window,
  dispatchEvent: jest.fn(() => true)
} as any

// Mock fetch for API tests
global.fetch = jest.fn()

// Set test environment variables
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'
process.env.JWT_SECRET = 'test-secret-key'
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000'

// Suppress console errors during tests (optional)
const originalError = console.error
beforeAll(() => {
  console.error = jest.fn()
})

afterAll(() => {
  console.error = originalError
})
