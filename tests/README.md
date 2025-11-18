# Test Suite for Vasudhā E-commerce

## Overview

This directory contains comprehensive tests for the Vasudhā e-commerce platform, including unit tests and integration tests.

## Test Structure

```
tests/
├── unit/              # Unit tests for individual functions
│   ├── cart.test.ts           # Cart utility tests
│   └── geolocation.test.ts    # Location & currency tests
├── integration/       # Integration tests for API endpoints
│   ├── auth.test.ts           # Authentication flow tests
│   ├── products.test.ts       # Product API tests
│   └── cart.test.ts           # End-to-end cart tests
├── mocks/            # Mock data and utilities
│   ├── localStorage.ts        # localStorage mock
│   └── products.ts            # Mock product data
├── setup.ts          # Test environment setup
└── README.md         # This file
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run unit tests only
```bash
npm test tests/unit
```

### Run integration tests only
```bash
npm test tests/integration
```

### Run specific test file
```bash
npm test tests/unit/cart.test.ts
```

### Run with coverage
```bash
npm test -- --coverage
```

### Watch mode (re-run on file changes)
```bash
npm test -- --watch
```

## Test Categories

## Test Coverage

**Unit Tests**

`unit/cart.test.ts` - Cart Utilities (26 tests)
- ✅ Add items to cart
- ✅ Remove items from cart
- ✅ Update quantities
- ✅ Calculate totals (subtotal, tax, shipping)
- ✅ Handle corrupted data
- ✅ Validate required fields
- ✅ Free shipping logic

`unit/cart-items.test.ts` - Cart Item Management (24 tests)
- ✅ Cart item counter
- ✅ Item additions with validation
- ✅ Item deletions and clearing
- ✅ Quantity updates and limits
- ✅ Cart persistence across sessions
- ✅ Event dispatching on changes

`unit/auth.test.ts` - Authentication & Sessions (28 tests)
- ✅ User creation with validation
- ✅ Email and password validation
- ✅ User login and JWT generation
- ✅ Guest checkout without registration
- ✅ Logout functionality
- ✅ Session timeout (24 hours)
- ✅ Session recovery (offline to online)

`unit/geolocation.test.ts` - Location Services (12 tests)
- ✅ Currency detection by country
- ✅ Price formatting for different currencies
- ✅ Shipping rate calculations
- ✅ Domestic vs international shipping

### Integration Tests

**Authentication Tests** (`integration/auth.test.ts`)
- ✅ User signup with validation
- ✅ User login with credentials
- ✅ Duplicate email prevention
- ✅ Password strength requirements
- ✅ Guest authentication
- ✅ JWT token generation

**Product Tests** (`integration/products.test.ts`)
- ✅ Get product list
- ✅ Filter by category
- ✅ Filter by price range
- ✅ Search products
- ✅ Pagination
- ✅ Sort by price
- ✅ Stock availability
- ✅ Featured products

**Cart Integration Tests** (`integration/cart.test.ts`)
- ✅ Add to cart flow
- ✅ Guest user cart persistence
- ✅ Cart across page navigation
- ✅ GST calculation (18%)
- ✅ Free shipping threshold (₹500)
- ✅ Checkout data preparation

**Session Management Tests** (`integration/session.test.ts`) - 32 tests
- ✅ Session creation and storage
- ✅ Session persistence across reloads
- ✅ 24-hour session timeout
- ✅ Auto-logout on expiration
- ✅ Cart preservation during timeout
- ✅ Offline state detection
- ✅ Queue cart updates while offline
- ✅ Sync on reconnection
- ✅ Merge local and server cart
- ✅ JWT validation and security
- ✅ Guest session management
- ✅ Guest to user conversion

**Admin Dashboard Tests** (`integration/admin.test.ts`) - 45+ tests
- ✅ Financial dashboard (revenue, sales, taxes)
- ✅ Profit margins and reports
- ✅ Payment methods breakdown
- ✅ Order processing and listing
- ✅ Order status tracking and updates
- ✅ Order fulfillment analytics
- ✅ Returns management (approve/reject)
- ✅ Refund processing
- ✅ Customer support tickets
- ✅ Ticket assignment and closure
- ✅ Response time tracking
- ✅ Analytics and metrics
- ✅ Customer acquisition tracking
- ✅ Top products analysis
- ✅ Inventory level monitoring

## Coverage Goals

- **Branches**: 50%
- **Functions**: 50%
- **Lines**: 50%
- **Statements**: 50%

## Mock Data

Mock data is available in `tests/mocks/products.ts`:
- `mockProducts` - Sample product catalog
- `mockUser` - Test user account
- `mockGuestUser` - Guest user session
- `mockCart` - Sample cart items
- `mockOrder` - Sample order data

## Environment Variables

Tests use the following environment variables (set in `setup.ts`):
- `DATABASE_URL` - Test database connection
- `JWT_SECRET` - Test JWT secret
- `NEXT_PUBLIC_API_URL` - API endpoint URL

## Writing New Tests

### Unit Test Example
```typescript
describe('MyFunction', () => {
  it('should do something', () => {
    const result = myFunction(input)
    expect(result).toBe(expected)
  })
})
```

### Integration Test Example
```typescript
describe('API Endpoint', () => {
  it('should return data', async () => {
    const response = await fetch('/api/endpoint')
    expect(response.status).toBe(200)
    
    const data = await response.json()
    expect(data).toBeDefined()
  })
})
```

## Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Clear localStorage and reset state between tests
3. **Descriptive Names**: Use clear, descriptive test names
4. **Arrange-Act-Assert**: Follow the AAA pattern
5. **Mock External Dependencies**: Use mocks for APIs, databases, etc.
6. **Test Edge Cases**: Include error cases and boundary conditions

## Debugging Tests

### Run single test
```bash
npm test -- -t "test name"
```

### Enable verbose output
```bash
npm test -- --verbose
```

### Show console logs
```bash
npm test -- --silent=false
```

## Continuous Integration

Tests should be run automatically on:
- Every commit (pre-commit hook)
- Pull requests
- Before deployment

## Future Improvements

- [ ] E2E tests with Playwright/Cypress
- [ ] Visual regression tests
- [ ] Performance tests
- [ ] Load testing
- [ ] Accessibility tests
- [ ] Security tests

## Contributing

When adding new features:
1. Write tests first (TDD approach)
2. Ensure tests pass locally
3. Maintain or improve coverage
4. Update this README if needed

## Support

For questions or issues with tests, please contact the development team or create an issue in the repository.
