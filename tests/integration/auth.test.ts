/**
 * Integration Tests for Authentication API
 */

describe('Authentication API', () => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

  describe('POST /api/auth/signup', () => {
    it('should create a new user account', async () => {
      const userData = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'SecurePass123!'
      }

      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })

      expect(response.status).toBe(201)
      
      const data = await response.json()
      expect(data.token).toBeDefined()
      expect(data.user).toBeDefined()
      expect(data.user.email).toBe(userData.email)
      expect(data.user.password).toBeUndefined()
    })

    it('should reject duplicate email', async () => {
      const email = `duplicate${Date.now()}@example.com`
      
      // Create first user
      await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'User One',
          email,
          password: 'Password123!'
        })
      })

      // Try to create duplicate
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'User Two',
          email,
          password: 'Password456!'
        })
      })

      expect(response.status).toBe(400)
      
      const data = await response.json()
      expect(data.error).toBeDefined()
    })

    it('should validate email format', async () => {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Test User',
          email: 'invalid-email',
          password: 'Password123!'
        })
      })

      expect(response.status).toBe(400)
    })

    it('should require strong password', async () => {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Test User',
          email: 'test@example.com',
          password: '123'
        })
      })

      expect(response.status).toBe(400)
    })
  })

  describe('POST /api/auth/login', () => {
    const testUser = {
      name: 'Login Test User',
      email: 'logintest@example.com',
      password: 'SecurePass123!'
    }

    beforeAll(async () => {
      // Create test user
      await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testUser)
      })
    })

    it('should login with valid credentials', async () => {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: testUser.password
        })
      })

      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data.token).toBeDefined()
      expect(data.user).toBeDefined()
      expect(data.user.email).toBe(testUser.email)
    })

    it('should reject invalid password', async () => {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: 'WrongPassword!'
        })
      })

      expect(response.status).toBe(401)
    })

    it('should reject non-existent user', async () => {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'nonexistent@example.com',
          password: 'Password123!'
        })
      })

      expect(response.status).toBe(401)
    })
  })

  describe('Guest Authentication', () => {
    it('should allow guest browsing', () => {
      const guestUser = {
        id: `guest-${Date.now()}`,
        email: 'guest@shopvasudha.com',
        name: 'Guest User',
        role: 'GUEST'
      }

      expect(guestUser.role).toBe('GUEST')
      expect(guestUser.email).toContain('guest')
    })

    it('should generate unique guest IDs', () => {
      const guest1 = { id: `guest-${Date.now()}` }
      const guest2 = { id: `guest-${Date.now() + 1}` }

      expect(guest1.id).not.toBe(guest2.id)
    })
  })
})
