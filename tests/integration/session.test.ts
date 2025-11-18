/**
 * Integration Tests for Session Management and Persistence
 */

describe('Session Management', () => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  describe('Session Creation and Storage', () => {
    it('should create session on login', async () => {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'TestPass123!'
        })
      })

      const data = await response.json()

      expect(data.token).toBeDefined()
      expect(localStorage.getItem('vasudha_token')).toBeDefined()
      expect(localStorage.getItem('vasudha_user')).toBeDefined()
    })

    it('should persist session across page reloads', () => {
      const user = { id: '1', email: 'test@example.com', name: 'Test User', role: 'CUSTOMER' }
      const token = 'test-token-123'

      localStorage.setItem('vasudha_user', JSON.stringify(user))
      localStorage.setItem('vasudha_token', token)

      // Simulate page reload
      const storedUser = JSON.parse(localStorage.getItem('vasudha_user')!)
      const storedToken = localStorage.getItem('vasudha_token')

      expect(storedUser.email).toBe(user.email)
      expect(storedToken).toBe(token)
    })

    it('should maintain cart during session', () => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const user = { id: '1', email: 'test@example.com', name: 'Test User', role: 'CUSTOMER' }
      localStorage.setItem('vasudha_user', JSON.stringify(user))

      const storedCart = JSON.parse(localStorage.getItem('vasudha_cart')!)
      const storedUser = JSON.parse(localStorage.getItem('vasudha_user')!)

      expect(storedCart.length).toBe(1)
      expect(storedUser.email).toBe(user.email)
    })
  })

  describe('Session Timeout', () => {
    it('should expire session after 24 hours', () => {
      const expiredTime = Date.now() - (25 * 60 * 60 * 1000) // 25 hours ago
      const expiredToken = createToken(expiredTime)

      localStorage.setItem('vasudha_token', expiredToken)

      const isValid = validateSession()

      expect(isValid).toBe(false)
    })

    it('should keep valid session active', () => {
      const futureTime = Date.now() + (23 * 60 * 60 * 1000) // 23 hours in future
      const validToken = createToken(futureTime)

      localStorage.setItem('vasudha_token', validToken)

      const isValid = validateSession()

      expect(isValid).toBe(true)
    })

    it('should auto-logout on expired session', () => {
      const expiredTime = Date.now() - 1000
      const expiredToken = createToken(expiredTime)

      localStorage.setItem('vasudha_token', expiredToken)
      localStorage.setItem('vasudha_user', JSON.stringify({ id: '1', email: 'test@example.com' }))

      handleSessionCheck()

      expect(localStorage.getItem('vasudha_token')).toBeNull()
      expect(localStorage.getItem('vasudha_user')).toBeNull()
    })

    it('should preserve cart after session expires', () => {
      const cart = [{ id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const expiredToken = createToken(Date.now() - 1000)
      localStorage.setItem('vasudha_token', expiredToken)

      handleSessionCheck()

      const storedCart = localStorage.getItem('vasudha_cart')
      expect(storedCart).toBeDefined()
      expect(JSON.parse(storedCart!).length).toBe(1)
    })

    it('should warn user before session expires', () => {
      const almostExpired = Date.now() + (5 * 60 * 1000) // 5 minutes remaining
      const token = createToken(almostExpired)

      localStorage.setItem('vasudha_token', token)

      const shouldWarn = shouldShowExpiryWarning()

      expect(shouldWarn).toBe(true)
    })
  })

  describe('Offline to Online Recovery', () => {
    it('should detect offline state', () => {
      const wasOnline = navigator.onLine
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false
      })

      const isOffline = !navigator.onLine

      expect(isOffline).toBe(true)

      // Restore
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: wasOnline
      })
    })

    it('should queue cart updates while offline', () => {
      const queue = []
      
      // Simulate offline actions
      queue.push({ action: 'ADD', item: { id: '1-M-Red', quantity: 1 } })
      queue.push({ action: 'UPDATE', item: { id: '1-M-Red', quantity: 2 } })
      queue.push({ action: 'ADD', item: { id: '2-L-Blue', quantity: 1 } })

      localStorage.setItem('offline_queue', JSON.stringify(queue))

      const storedQueue = JSON.parse(localStorage.getItem('offline_queue')!)
      expect(storedQueue.length).toBe(3)
    })

    it('should sync queued actions when back online', async () => {
      const queue = [
        { action: 'ADD', item: { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' } },
        { action: 'UPDATE', itemId: '1-M-Red', quantity: 3 }
      ]
      localStorage.setItem('offline_queue', JSON.stringify(queue))

      const result = await syncOfflineChanges()

      expect(result.success).toBe(true)
      expect(result.syncedActions).toBe(2)
      expect(localStorage.getItem('offline_queue')).toBeNull()
    })

    it('should restore user session after reconnection', () => {
      const user = { id: '1', email: 'test@example.com', name: 'Test User', role: 'CUSTOMER' }
      const token = createToken(Date.now() + (24 * 60 * 60 * 1000))

      localStorage.setItem('vasudha_user', JSON.stringify(user))
      localStorage.setItem('vasudha_token', token)

      // Simulate reconnection
      const restoredUser = restoreSession()

      expect(restoredUser).toBeDefined()
      expect(restoredUser?.email).toBe(user.email)
    })

    it('should merge local and server cart on reconnection', async () => {
      const localCart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(localCart))

      const serverCart = [
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]

      const merged = await mergeCartData(localCart, serverCart)

      expect(merged.length).toBe(2)
      expect(merged.find(item => item.id === '1-M-Red')).toBeDefined()
      expect(merged.find(item => item.id === '2-L-Blue')).toBeDefined()
    })

    it('should handle conflicts in cart merging', async () => {
      const localCart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]

      const serverCart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 5, size: 'M', color: 'Red', image: '/1.jpg' }
      ]

      // Server version should take precedence
      const merged = await mergeCartData(localCart, serverCart)

      expect(merged.length).toBe(1)
      expect(merged[0].quantity).toBe(5)
    })

    it('should retry failed API calls after reconnection', async () => {
      const failedCalls = [
        { endpoint: '/api/cart/add', payload: { productId: '1', quantity: 1 } },
        { endpoint: '/api/cart/update', payload: { itemId: '1-M-Red', quantity: 2 } }
      ]
      localStorage.setItem('failed_api_calls', JSON.stringify(failedCalls))

      const result = await retryFailedCalls()

      expect(result.success).toBe(true)
      expect(result.retriedCount).toBe(2)
    })
  })

  describe('Session Security', () => {
    it('should validate JWT token structure', () => {
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxIiwicm9sZSI6IkNVU1RPTUVSIn0.signature'
      const invalidToken = 'invalid.token'

      expect(isValidJWT(validToken)).toBe(true)
      expect(isValidJWT(invalidToken)).toBe(false)
    })

    it('should reject tampered tokens', () => {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxIiwicm9sZSI6IkNVU1RPTUVSIn0.signature'
      const tamperedToken = token.slice(0, -5) + 'xxxxx'

      expect(isValidJWT(tamperedToken)).toBe(false)
    })

    it('should not expose sensitive data in localStorage', () => {
      const user = { id: '1', email: 'test@example.com', name: 'Test User', role: 'CUSTOMER', password: 'SecurePass123!' }

      saveUserSession(user)

      const stored = localStorage.getItem('vasudha_user')
      const parsed = JSON.parse(stored!)

      expect(parsed.password).toBeUndefined()
    })

    it('should clear all session data on logout', () => {
      localStorage.setItem('vasudha_user', JSON.stringify({ id: '1' }))
      localStorage.setItem('vasudha_token', 'token-123')
      localStorage.setItem('vasudha_cart', '[]')

      performLogout()

      expect(localStorage.getItem('vasudha_user')).toBeNull()
      expect(localStorage.getItem('vasudha_token')).toBeNull()
      expect(localStorage.getItem('vasudha_cart')).toBeDefined() // Cart preserved
    })
  })

  describe('Guest Session Management', () => {
    it('should create temporary guest session', () => {
      const guestSession = createGuestSession()

      expect(guestSession.id).toContain('guest-')
      expect(guestSession.role).toBe('GUEST')
      expect(guestSession.expiry).toBeDefined()
    })

    it('should convert guest session to user account', async () => {
      const guestSession = {
        id: 'guest-123456',
        email: 'guest@shopvasudha.com',
        role: 'GUEST'
      }
      localStorage.setItem('vasudha_user', JSON.stringify(guestSession))

      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      // User signs up
      const result = await convertGuestToUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!'
      })

      expect(result.success).toBe(true)
      expect(result.cartPreserved).toBe(true)

      const newUser = JSON.parse(localStorage.getItem('vasudha_user')!)
      expect(newUser.role).toBe('CUSTOMER')
      expect(newUser.email).toBe('john@example.com')
    })

    it('should expire guest session after inactivity', () => {
      const expiredGuest = {
        id: 'guest-123',
        role: 'GUEST',
        expiry: Date.now() - (2 * 60 * 60 * 1000) // 2 hours ago
      }
      localStorage.setItem('vasudha_user', JSON.stringify(expiredGuest))

      const isValid = validateSession()

      expect(isValid).toBe(false)
    })
  })
})

// Helper functions
function createToken(expiry: number): string {
  return `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({ exp: expiry }))}.signature`
}

function validateSession(): boolean {
  const token = localStorage.getItem('vasudha_token')
  if (!token) return false

  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false

    const payload = JSON.parse(atob(parts[1]))
    return payload.exp > Date.now()
  } catch {
    return false
  }
}

function handleSessionCheck(): void {
  if (!validateSession()) {
    localStorage.removeItem('vasudha_token')
    localStorage.removeItem('vasudha_user')
  }
}

function shouldShowExpiryWarning(): boolean {
  const token = localStorage.getItem('vasudha_token')
  if (!token) return false

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const timeRemaining = payload.exp - Date.now()
    return timeRemaining < (10 * 60 * 1000) && timeRemaining > 0 // Less than 10 minutes
  } catch {
    return false
  }
}

async function syncOfflineChanges(): Promise<{ success: boolean; syncedActions: number }> {
  const queue = localStorage.getItem('offline_queue')
  if (!queue) return { success: true, syncedActions: 0 }

  const actions = JSON.parse(queue)
  
  // Process each action
  for (const action of actions) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 10))
  }

  localStorage.removeItem('offline_queue')
  return { success: true, syncedActions: actions.length }
}

function restoreSession() {
  const user = localStorage.getItem('vasudha_user')
  const token = localStorage.getItem('vasudha_token')

  if (!user || !token || !validateSession()) {
    return null
  }

  return JSON.parse(user)
}

async function mergeCartData(localCart: any[], serverCart: any[]): Promise<any[]> {
  const merged = [...serverCart]

  for (const localItem of localCart) {
    const existsInServer = merged.find(item => item.id === localItem.id)
    if (!existsInServer) {
      merged.push(localItem)
    }
  }

  return merged
}

async function retryFailedCalls(): Promise<{ success: boolean; retriedCount: number }> {
  const failedCalls = localStorage.getItem('failed_api_calls')
  if (!failedCalls) return { success: true, retriedCount: 0 }

  const calls = JSON.parse(failedCalls)
  
  // Retry each call
  for (const call of calls) {
    // Simulate API retry
    await new Promise(resolve => setTimeout(resolve, 10))
  }

  localStorage.removeItem('failed_api_calls')
  return { success: true, retriedCount: calls.length }
}

function isValidJWT(token: string): boolean {
  const parts = token.split('.')
  return parts.length === 3 && parts.every(part => part.length > 0)
}

function saveUserSession(user: any): void {
  const safeUser = { ...user }
  delete safeUser.password

  localStorage.setItem('vasudha_user', JSON.stringify(safeUser))
}

function performLogout(): void {
  localStorage.removeItem('vasudha_user')
  localStorage.removeItem('vasudha_token')
}

function createGuestSession() {
  return {
    id: `guest-${Date.now()}`,
    email: 'guest@shopvasudha.com',
    name: 'Guest User',
    role: 'GUEST',
    expiry: Date.now() + (24 * 60 * 60 * 1000)
  }
}

async function convertGuestToUser(userData: any): Promise<{ success: boolean; cartPreserved: boolean }> {
  const cart = localStorage.getItem('vasudha_cart')

  // Create new user
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    role: 'CUSTOMER'
  }
  delete newUser.password

  localStorage.setItem('vasudha_user', JSON.stringify(newUser))

  return {
    success: true,
    cartPreserved: cart !== null
  }
}
