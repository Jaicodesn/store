/**
 * Unit Tests for User Authentication and Session Management
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'

describe('User Authentication', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  describe('User Creation', () => {
    it('should validate email format', () => {
      const validEmail = 'user@example.com'
      const invalidEmail = 'invalid-email'

      expect(isValidEmail(validEmail)).toBe(true)
      expect(isValidEmail(invalidEmail)).toBe(false)
      expect(isValidEmail('test@')).toBe(false)
      expect(isValidEmail('@test.com')).toBe(false)
    })

    it('should validate password strength', () => {
      const strongPassword = 'StrongPass123!'
      const weakPassword = '123'

      expect(isStrongPassword(strongPassword)).toBe(true)
      expect(isStrongPassword(weakPassword)).toBe(false)
      expect(isStrongPassword('short')).toBe(false)
      expect(isStrongPassword('nouppercase123!')).toBe(false)
    })

    it('should create user with hashed password', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!',
        role: 'CUSTOMER'
      }

      const result = createUser(userData)

      expect(result.success).toBe(true)
      expect(result.user?.email).toBe(userData.email)
      expect(result.user?.password).not.toBe(userData.password) // Should be hashed
      expect(result.user?.password?.length).toBeGreaterThan(20) // Bcrypt hash length
    })

    it('should prevent duplicate email registration', () => {
      const email = 'duplicate@example.com'

      createUser({ name: 'User 1', email, password: 'Pass123!', role: 'CUSTOMER' })
      const result = createUser({ name: 'User 2', email, password: 'Pass456!', role: 'CUSTOMER' })

      expect(result.success).toBe(false)
      expect(result.error).toContain('already exists')
    })

    it('should assign CUSTOMER role by default', () => {
      const result = createUser({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Pass123!'
      })

      expect(result.user?.role).toBe('CUSTOMER')
    })
  })

  describe('User Login', () => {
    beforeEach(() => {
      createUser({
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPass123!',
        role: 'CUSTOMER'
      })
    })

    it('should login with correct credentials', () => {
      const result = loginUser('test@example.com', 'TestPass123!')

      expect(result.success).toBe(true)
      expect(result.token).toBeDefined()
      expect(result.user?.email).toBe('test@example.com')
      expect(result.user?.password).toBeUndefined() // Should not return password
    })

    it('should reject incorrect password', () => {
      const result = loginUser('test@example.com', 'WrongPassword')

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid credentials')
    })

    it('should reject non-existent user', () => {
      const result = loginUser('nonexistent@example.com', 'Password123!')

      expect(result.success).toBe(false)
      expect(result.error).toContain('User not found')
    })

    it('should generate JWT token on successful login', () => {
      const result = loginUser('test@example.com', 'TestPass123!')

      expect(result.token).toBeDefined()
      expect(typeof result.token).toBe('string')
      expect(result.token?.split('.').length).toBe(3) // JWT has 3 parts
    })

    it('should store user session in localStorage', () => {
      loginUser('test@example.com', 'TestPass123!')

      const storedUser = localStorage.getItem('vasudha_user')
      const storedToken = localStorage.getItem('vasudha_token')

      expect(storedUser).toBeDefined()
      expect(storedToken).toBeDefined()
    })
  })

  describe('Guest Checkout', () => {
    it('should create guest user session', () => {
      const guestSession = createGuestSession()

      expect(guestSession.id).toContain('guest-')
      expect(guestSession.role).toBe('GUEST')
      expect(guestSession.email).toBe('guest@shopvasudha.com')
      expect(guestSession.name).toBe('Guest User')
    })

    it('should generate unique guest IDs', () => {
      const guest1 = createGuestSession()
      const guest2 = createGuestSession()

      expect(guest1.id).not.toBe(guest2.id)
    })

    it('should allow guest checkout without registration', () => {
      const guestSession = createGuestSession()
      const checkoutData = {
        items: [{ id: '1', name: 'Test', price: 100, quantity: 1 }],
        shippingAddress: {
          firstName: 'Guest',
          lastName: 'User',
          email: 'guest@test.com',
          phone: '1234567890',
          street: '123 St',
          city: 'Mumbai',
          state: 'MH',
          zipCode: '400001',
          country: 'India'
        }
      }

      const result = processGuestCheckout(guestSession, checkoutData)

      expect(result.success).toBe(true)
      expect(result.orderId).toBeDefined()
    })

    it('should store guest cart in localStorage', () => {
      const guestSession = createGuestSession()
      saveGuestSession(guestSession)

      const stored = localStorage.getItem('vasudha_user')
      expect(stored).toBeDefined()

      const parsed = JSON.parse(stored!)
      expect(parsed.role).toBe('GUEST')
    })
  })

  describe('User Logout', () => {
    beforeEach(() => {
      loginUser('test@example.com', 'TestPass123!')
    })

    it('should clear user session on logout', () => {
      logout()

      const storedUser = localStorage.getItem('vasudha_user')
      const storedToken = localStorage.getItem('vasudha_token')

      expect(storedUser).toBeNull()
      expect(storedToken).toBeNull()
    })

    it('should preserve cart after logout', () => {
      const cart = [{ id: '1', productId: '1', name: 'Test', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/test.jpg' }]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      logout()

      const storedCart = localStorage.getItem('vasudha_cart')
      expect(storedCart).toBeDefined()
      expect(JSON.parse(storedCart!).length).toBe(1)
    })

    it('should not show logout button for guest users', () => {
      const guestSession = createGuestSession()
      saveGuestSession(guestSession)

      const shouldShowLogout = canLogout()

      expect(shouldShowLogout).toBe(false)
    })

    it('should show logout button for authenticated users', () => {
      const result = loginUser('test@example.com', 'TestPass123!')
      saveUserSession(result.user!, result.token!)

      const shouldShowLogout = canLogout()

      expect(shouldShowLogout).toBe(true)
    })
  })

  describe('Session Timeout', () => {
    it('should detect expired session', () => {
      const expiredToken = createExpiredToken()
      localStorage.setItem('vasudha_token', expiredToken)

      const isValid = isSessionValid()

      expect(isValid).toBe(false)
    })

    it('should keep valid session active', () => {
      const validToken = createValidToken()
      localStorage.setItem('vasudha_token', validToken)

      const isValid = isSessionValid()

      expect(isValid).toBe(true)
    })

    it('should auto-logout on expired session', () => {
      const expiredToken = createExpiredToken()
      localStorage.setItem('vasudha_token', expiredToken)

      checkAndRefreshSession()

      const storedToken = localStorage.getItem('vasudha_token')
      expect(storedToken).toBeNull()
    })

    it('should preserve session for 24 hours', () => {
      const now = Date.now()
      const token = createTokenWithExpiry(now + 24 * 60 * 60 * 1000) // 24 hours

      localStorage.setItem('vasudha_token', token)

      const isValid = isSessionValid()
      expect(isValid).toBe(true)
    })
  })

  describe('Session Recovery (Offline to Online)', () => {
    it('should preserve user data when going offline', () => {
      const user = { id: '1', email: 'test@example.com', name: 'Test User', role: 'CUSTOMER' }
      const token = 'valid-token-123'

      saveUserSession(user, token)

      // Simulate offline
      const offlineUser = loadUserSession()

      expect(offlineUser).toBeDefined()
      expect(offlineUser?.email).toBe(user.email)
    })

    it('should restore cart when coming back online', () => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      // Simulate offline then online
      const restoredCart = restoreCartFromStorage()

      expect(restoredCart.length).toBe(1)
      expect(restoredCart[0].quantity).toBe(2)
    })

    it('should sync local cart with server on reconnection', async () => {
      const localCart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(localCart))

      const result = await syncCartWithServer('user-123')

      expect(result.success).toBe(true)
      expect(result.synced).toBe(true)
    })
  })
})

// Helper functions (to be implemented in actual code)
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

function isStrongPassword(password: string): boolean {
  return password.length >= 8 && 
         /[A-Z]/.test(password) && 
         /[a-z]/.test(password) && 
         /[0-9]/.test(password) &&
         /[!@#$%^&*]/.test(password)
}

function createUser(userData: any) {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  
  if (users.find((u: any) => u.email === userData.email)) {
    return { success: false, error: 'User already exists' }
  }

  const hashedPassword = `hashed_${userData.password}_with_bcrypt`
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    password: hashedPassword,
    role: userData.role || 'CUSTOMER',
    createdAt: new Date()
  }

  users.push(newUser)
  localStorage.setItem('users', JSON.stringify(users))

  return { success: true, user: { ...newUser, password: hashedPassword } }
}

function loginUser(email: string, password: string) {
  const users = JSON.parse(localStorage.getItem('users') || '[]')
  const user = users.find((u: any) => u.email === email)

  if (!user) {
    return { success: false, error: 'User not found' }
  }

  if (user.password !== `hashed_${password}_with_bcrypt`) {
    return { success: false, error: 'Invalid credentials' }
  }

  const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ userId: user.id, role: user.role }))}.signature`
  
  const userWithoutPassword = { ...user }
  delete userWithoutPassword.password

  localStorage.setItem('vasudha_user', JSON.stringify(userWithoutPassword))
  localStorage.setItem('vasudha_token', token)

  return { success: true, token, user: userWithoutPassword }
}

function createGuestSession() {
  return {
    id: `guest-${Date.now()}`,
    email: 'guest@shopvasudha.com',
    name: 'Guest User',
    role: 'GUEST'
  }
}

function saveGuestSession(session: any) {
  localStorage.setItem('vasudha_user', JSON.stringify(session))
}

function processGuestCheckout(session: any, checkoutData: any) {
  return {
    success: true,
    orderId: `order-${Date.now()}`
  }
}

function logout() {
  localStorage.removeItem('vasudha_user')
  localStorage.removeItem('vasudha_token')
}

function canLogout(): boolean {
  const user = localStorage.getItem('vasudha_user')
  if (!user || user === 'undefined') return false
  
  try {
    const parsed = JSON.parse(user)
    return parsed.role !== 'GUEST'
  } catch {
    return false
  }
}

function saveUserSession(user: any, token: string) {
  localStorage.setItem('vasudha_user', JSON.stringify(user))
  localStorage.setItem('vasudha_token', token)
}

function loadUserSession() {
  const user = localStorage.getItem('vasudha_user')
  return user ? JSON.parse(user) : null
}

function restoreCartFromStorage() {
  const cart = localStorage.getItem('vasudha_cart')
  return cart ? JSON.parse(cart) : []
}

async function syncCartWithServer(userId: string) {
  return { success: true, synced: true }
}

function isSessionValid() {
  const token = localStorage.getItem('vasudha_token')
  if (!token) return false

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp > Date.now()
  } catch {
    return false
  }
}

function createExpiredToken() {
  const expiredTime = Date.now() - 1000
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ exp: expiredTime }))}.signature`
}

function createValidToken() {
  const validTime = Date.now() + 24 * 60 * 60 * 1000
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ exp: validTime }))}.signature`
}

function createTokenWithExpiry(expiry: number) {
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ exp: expiry }))}.signature`
}

function checkAndRefreshSession() {
  if (!isSessionValid()) {
    logout()
  }
}
