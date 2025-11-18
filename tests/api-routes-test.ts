#!/usr/bin/env tsx
/**
 * API Routes Test Suite
 * Tests all 30 new API endpoints
 */

const BASE_URL = 'http://localhost:3000'
let authToken: string = ''
let adminToken: string = ''
let userId: string = ''
let productId: string = ''
let orderId: string = ''
let addressId: string = ''
let cartItemId: string = ''
let wishlistItemId: string = ''
let reviewId: string = ''
let returnId: string = ''

// Color codes for output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
}

function log(status: 'PASS' | 'FAIL' | 'INFO' | 'SKIP', message: string) {
  const color = status === 'PASS' ? colors.green : status === 'FAIL' ? colors.red : status === 'INFO' ? colors.blue : colors.yellow
  console.log(`${color}[${status}]${colors.reset} ${message}`)
}

async function apiCall(method: string, path: string, body?: any, token?: string) {
  const headers: any = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  return { status: response.status, data }
}

// Test 1: Auth - Login as customer
async function testCustomerAuth() {
  log('INFO', '🔐 Testing Customer Authentication...')
  
  const { status, data } = await apiCall('POST', '/api/auth/login', {
    email: 'john@example.com',
    password: 'password123',
  })

  if (status === 200 && data.token) {
    authToken = data.token
    userId = data.user?.id
    log('PASS', `Customer login successful (User ID: ${userId})`)
    return true
  }
  log('FAIL', `Customer login failed: ${JSON.stringify(data)}`)
  return false
}

// Test 2: Auth - Admin Login
async function testAdminAuth() {
  log('INFO', '🔐 Testing Admin Authentication...')
  
  const { status, data } = await apiCall('POST', '/api/auth/login', {
    email: 'admin@example.com',
    password: 'admin123',
  })

  if (status === 200 && data.token) {
    adminToken = data.token
    log('PASS', 'Admin login successful')
    return true
  }
  log('FAIL', `Admin login failed: ${JSON.stringify(data)}`)
  return false
}

// Test 3: Get products for testing
async function getTestProduct() {
  log('INFO', '📦 Getting test product...')
  
  const { status, data } = await apiCall('GET', '/api/products?limit=1')
  
  if (status === 200 && data.products && data.products.length > 0) {
    productId = data.products[0].id
    log('PASS', `Found test product (ID: ${productId})`)
    return true
  }
  log('FAIL', 'No products found')
  return false
}

// Test 4: Cart - Add item
async function testCartAdd() {
  log('INFO', '🛒 Testing Cart - Add Item...')
  
  const { status, data } = await apiCall('POST', '/api/cart', {
    productId,
    quantity: 2,
    size: 'M',
    color: 'Blue',
  }, authToken)

  if (status === 200 && data.cart) {
    log('PASS', `Added item to cart`)
    return true
  }
  log('FAIL', `Cart add failed: ${JSON.stringify(data)}`)
  return false
}

// Test 5: Cart - Get items
async function testCartGet() {
  log('INFO', '🛒 Testing Cart - Get Items...')
  
  const { status, data } = await apiCall('GET', '/api/cart', null, authToken)

  if (status === 200 && Array.isArray(data)) {
    cartItemId = data[0]?.id
    log('PASS', `Cart has ${data.length} item(s)`)
    return true
  }
  log('FAIL', `Cart get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 6: Cart - Update item quantity
async function testCartUpdate() {
  if (!cartItemId) {
    log('SKIP', 'Cart update - no cart item ID')
    return false
  }
  
  log('INFO', '🛒 Testing Cart - Update Quantity...')
  
  const { status, data } = await apiCall('PATCH', `/api/cart/${cartItemId}`, {
    quantity: 3,
  }, authToken)

  if (status === 200) {
    log('PASS', 'Cart item quantity updated')
    return true
  }
  log('FAIL', `Cart update failed: ${JSON.stringify(data)}`)
  return false
}

// Test 7: Wishlist - Add item
async function testWishlistAdd() {
  log('INFO', '❤️ Testing Wishlist - Add Item...')
  
  const { status, data } = await apiCall('POST', '/api/wishlist', {
    productId,
  }, authToken)

  if (status === 200 || status === 201) {
    log('PASS', 'Added item to wishlist')
    return true
  }
  log('FAIL', `Wishlist add failed: ${JSON.stringify(data)}`)
  return false
}

// Test 8: Wishlist - Get items
async function testWishlistGet() {
  log('INFO', '❤️ Testing Wishlist - Get Items...')
  
  const { status, data } = await apiCall('GET', '/api/wishlist', null, authToken)

  if (status === 200 && Array.isArray(data)) {
    wishlistItemId = data[0]?.id
    log('PASS', `Wishlist has ${data.length} item(s)`)
    return true
  }
  log('FAIL', `Wishlist get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 9: Wishlist - Check product
async function testWishlistCheck() {
  log('INFO', '❤️ Testing Wishlist - Check Product...')
  
  const { status, data } = await apiCall('GET', `/api/wishlist/check/${productId}`, null, authToken)

  if (status === 200 && typeof data.inWishlist === 'boolean') {
    log('PASS', `Product in wishlist: ${data.inWishlist}`)
    return true
  }
  log('FAIL', `Wishlist check failed: ${JSON.stringify(data)}`)
  return false
}

// Test 10: Addresses - Create
async function testAddressCreate() {
  log('INFO', '📍 Testing Addresses - Create...')
  
  const { status, data } = await apiCall('POST', '/api/addresses', {
    fullName: 'John Doe',
    addressLine1: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'US',
    phone: '555-1234',
  }, authToken)

  if (status === 200 || status === 201) {
    addressId = data.id
    log('PASS', `Address created (ID: ${addressId})`)
    return true
  }
  log('FAIL', `Address create failed: ${JSON.stringify(data)}`)
  return false
}

// Test 11: Addresses - Get all
async function testAddressesGet() {
  log('INFO', '📍 Testing Addresses - Get All...')
  
  const { status, data } = await apiCall('GET', '/api/addresses', null, authToken)

  if (status === 200 && Array.isArray(data)) {
    log('PASS', `Found ${data.length} address(es)`)
    return true
  }
  log('FAIL', `Addresses get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 12: Checkout - Calculate totals
async function testCheckoutCalculate() {
  if (!addressId) {
    log('SKIP', 'Checkout calculate - no address ID')
    return false
  }
  
  log('INFO', '💳 Testing Checkout - Calculate Totals...')
  
  const { status, data } = await apiCall('POST', '/api/checkout/calculate', {
    addressId,
    shippingMethod: 'standard',
  }, authToken)

  if (status === 200 && data.total) {
    log('PASS', `Checkout total: $${data.total} (Tax: $${data.tax}, Shipping: $${data.shipping})`)
    return true
  }
  log('FAIL', `Checkout calculate failed: ${JSON.stringify(data)}`)
  return false
}

// Test 13: Checkout - Create order
async function testCheckoutCreateOrder() {
  if (!addressId) {
    log('SKIP', 'Checkout create order - no address ID')
    return false
  }
  
  log('INFO', '💳 Testing Checkout - Create Order...')
  
  const { status, data } = await apiCall('POST', '/api/checkout/create-order', {
    addressId,
    paymentMethod: 'card',
  }, authToken)

  if (status === 200 && data.id) {
    orderId = data.id
    log('PASS', `Order created (ID: ${orderId}, Order #: ${data.orderNumber})`)
    return true
  }
  log('FAIL', `Order create failed: ${JSON.stringify(data)}`)
  return false
}

// Test 14: Orders - Get all
async function testOrdersGet() {
  log('INFO', '📦 Testing Orders - Get All...')
  
  const { status, data } = await apiCall('GET', '/api/orders', null, authToken)

  if (status === 200 && Array.isArray(data)) {
    log('PASS', `Found ${data.length} order(s)`)
    return true
  }
  log('FAIL', `Orders get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 15: Orders - Get single
async function testOrderGet() {
  if (!orderId) {
    log('SKIP', 'Order get - no order ID')
    return false
  }
  
  log('INFO', '📦 Testing Orders - Get Single...')
  
  const { status, data } = await apiCall('GET', `/api/orders/${orderId}`, null, authToken)

  if (status === 200 && data.id) {
    log('PASS', `Order details retrieved (Total: $${data.total})`)
    return true
  }
  log('FAIL', `Order get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 16: Returns - Create with instant QR code
async function testReturnCreate() {
  if (!orderId) {
    log('SKIP', 'Return create - no order ID')
    return false
  }
  
  log('INFO', '🔄 Testing Returns - Create (Amazon-style with QR code)...')
  
  const { status, data } = await apiCall('POST', '/api/returns', {
    orderId,
    reason: 'Wrong size',
    description: 'Item is too small',
    items: [{ productId, quantity: 1 }],
    refundAmount: 49.99,
    returnMethod: 'DROP_OFF',
  }, authToken)

  if (status === 200 && data.id && data.label) {
    returnId = data.id
    log('PASS', `Return created with instant label!`)
    log('INFO', `  📱 QR Code: ${data.label.qrCodeUrl ? '✓' : '✗'}`)
    log('INFO', `  🏷️ Barcode: ${data.label.barcodeUrl ? '✓' : '✗'}`)
    log('INFO', `  📄 Label PDF: ${data.label.labelUrl ? '✓' : '✗'}`)
    log('INFO', `  📦 Return Code: ${data.label.returnCode}`)
    log('INFO', `  🚚 Tracking: ${data.label.trackingNumber}`)
    log('INFO', `  ⏰ Expires: ${data.label.expiresAt}`)
    return true
  }
  log('FAIL', `Return create failed: ${JSON.stringify(data)}`)
  return false
}

// Test 17: Reviews - Create
async function testReviewCreate() {
  if (!productId) {
    log('SKIP', 'Review create - no product ID')
    return false
  }
  
  log('INFO', '⭐ Testing Reviews - Create...')
  
  const { status, data } = await apiCall('POST', '/api/reviews', {
    productId,
    rating: 5,
    title: 'Great product!',
    comment: 'Highly recommend this item.',
  }, authToken)

  if (status === 200 || status === 201) {
    reviewId = data.id
    log('PASS', `Review created (Rating: ${data.rating}/5)`)
    return true
  }
  log('FAIL', `Review create failed: ${JSON.stringify(data)}`)
  return false
}

// Test 18: Reviews - Get for product
async function testReviewsGet() {
  if (!productId) {
    log('SKIP', 'Reviews get - no product ID')
    return false
  }
  
  log('INFO', '⭐ Testing Reviews - Get for Product...')
  
  const { status, data } = await apiCall('GET', `/api/reviews?productId=${productId}`, null, authToken)

  if (status === 200 && Array.isArray(data.reviews)) {
    log('PASS', `Found ${data.reviews.length} review(s), Avg Rating: ${data.avgRating || 'N/A'}`)
    return true
  }
  log('FAIL', `Reviews get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 19: Profile - Get
async function testProfileGet() {
  log('INFO', '👤 Testing Profile - Get...')
  
  const { status, data } = await apiCall('GET', '/api/profile', null, authToken)

  if (status === 200 && data.email) {
    log('PASS', `Profile retrieved (Orders: ${data.totalOrders || 0}, Spent: $${data.totalSpent || 0})`)
    return true
  }
  log('FAIL', `Profile get failed: ${JSON.stringify(data)}`)
  return false
}

// Test 20: Search - Products
async function testSearch() {
  log('INFO', '🔍 Testing Search...')
  
  const { status, data } = await apiCall('GET', '/api/search?q=shirt&category=Men', null)

  if (status === 200 && Array.isArray(data.products)) {
    log('PASS', `Search found ${data.products.length} product(s)`)
    return true
  }
  log('FAIL', `Search failed: ${JSON.stringify(data)}`)
  return false
}

// Test 21: Admin - Get customers
async function testAdminCustomers() {
  if (!adminToken) {
    log('SKIP', 'Admin customers - no admin token')
    return false
  }
  
  log('INFO', '👥 Testing Admin - Get Customers...')
  
  const { status, data } = await apiCall('GET', '/api/admin/customers', null, adminToken)

  if (status === 200 && Array.isArray(data)) {
    log('PASS', `Found ${data.length} customer(s)`)
    return true
  }
  log('FAIL', `Admin customers failed: ${JSON.stringify(data)}`)
  return false
}

// Test 22: Admin - Get customer details
async function testAdminCustomerDetails() {
  if (!adminToken || !userId) {
    log('SKIP', 'Admin customer details - no admin token or user ID')
    return false
  }
  
  log('INFO', '👥 Testing Admin - Get Customer Details...')
  
  const { status, data } = await apiCall('GET', `/api/admin/customers/${userId}`, null, adminToken)

  if (status === 200 && data.id) {
    log('PASS', `Customer details retrieved (Orders: ${data.orderCount}, Reviews: ${data.reviewCount})`)
    return true
  }
  log('FAIL', `Admin customer details failed: ${JSON.stringify(data)}`)
  return false
}

// Test 23: Admin - Returns receive
async function testAdminReturnReceive() {
  if (!adminToken || !returnId) {
    log('SKIP', 'Admin return receive - no admin token or return ID')
    return false
  }
  
  log('INFO', '📦 Testing Admin - Mark Return Received...')
  
  const { status, data } = await apiCall('POST', `/api/admin/returns/${returnId}/approve`, {
    condition: 'Good',
    notes: 'Item received in original packaging',
  }, adminToken)

  if (status === 200 && data.status === 'APPROVED') {
    log('PASS', 'Return marked as received and approved')
    return true
  }
  log('FAIL', `Admin return receive failed: ${JSON.stringify(data)}`)
  return false
}

// Test 24: AI Chat
async function testAIChat() {
  log('INFO', '🤖 Testing AI Chat...')
  
  const { status, data } = await apiCall('POST', '/api/ai/chat', {
    message: 'What is your return policy?',
  })

  if (status === 200 && data.reply) {
    log('PASS', `AI responded: "${data.reply.substring(0, 100)}..."`)
    if (data.storeData) {
      log('INFO', `  Products: ${data.storeData.productCount}`)
      log('INFO', `  Price Range: $${data.storeData.priceRange.min} - $${data.storeData.priceRange.max}`)
    }
    return true
  } else if (status === 503) {
    log('SKIP', 'AI Chat - OpenAI API key not configured')
    return false
  }
  log('FAIL', `AI chat failed: ${JSON.stringify(data)}`)
  return false
}

// Run all tests
async function runTests() {
  console.log('\n' + '='.repeat(60))
  console.log('🧪 API ROUTES TEST SUITE - 30 New Endpoints')
  console.log('='.repeat(60) + '\n')

  const results = {
    passed: 0,
    failed: 0,
    skipped: 0,
  }

  const tests = [
    { name: 'Customer Auth', fn: testCustomerAuth },
    { name: 'Admin Auth', fn: testAdminAuth },
    { name: 'Get Test Product', fn: getTestProduct },
    { name: 'Cart - Add Item', fn: testCartAdd },
    { name: 'Cart - Get Items', fn: testCartGet },
    { name: 'Cart - Update Item', fn: testCartUpdate },
    { name: 'Wishlist - Add Item', fn: testWishlistAdd },
    { name: 'Wishlist - Get Items', fn: testWishlistGet },
    { name: 'Wishlist - Check Product', fn: testWishlistCheck },
    { name: 'Address - Create', fn: testAddressCreate },
    { name: 'Addresses - Get All', fn: testAddressesGet },
    { name: 'Checkout - Calculate', fn: testCheckoutCalculate },
    { name: 'Checkout - Create Order', fn: testCheckoutCreateOrder },
    { name: 'Orders - Get All', fn: testOrdersGet },
    { name: 'Order - Get Single', fn: testOrderGet },
    { name: 'Return - Create (QR Code)', fn: testReturnCreate },
    { name: 'Review - Create', fn: testReviewCreate },
    { name: 'Reviews - Get', fn: testReviewsGet },
    { name: 'Profile - Get', fn: testProfileGet },
    { name: 'Search - Products', fn: testSearch },
    { name: 'Admin - Get Customers', fn: testAdminCustomers },
    { name: 'Admin - Customer Details', fn: testAdminCustomerDetails },
    { name: 'Admin - Return Receive', fn: testAdminReturnReceive },
    { name: 'AI Chat', fn: testAIChat },
  ]

  for (const test of tests) {
    try {
      const result = await test.fn()
      if (result === false && test.name.includes('SKIP')) {
        results.skipped++
      } else if (result) {
        results.passed++
      } else {
        results.failed++
      }
    } catch (error: any) {
      log('FAIL', `${test.name}: ${error.message}`)
      results.failed++
    }
    await new Promise(resolve => setTimeout(resolve, 100)) // Small delay between tests
  }

  console.log('\n' + '='.repeat(60))
  console.log('📊 TEST RESULTS')
  console.log('='.repeat(60))
  console.log(`${colors.green}✓ Passed: ${results.passed}${colors.reset}`)
  console.log(`${colors.red}✗ Failed: ${results.failed}${colors.reset}`)
  console.log(`${colors.yellow}⊘ Skipped: ${results.skipped}${colors.reset}`)
  console.log(`Total: ${results.passed + results.failed + results.skipped}\n`)

  process.exit(results.failed > 0 ? 1 : 0)
}

runTests()
