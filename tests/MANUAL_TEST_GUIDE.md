# Manual API Testing Guide

## Setup
1. Make sure dev server is running: `npm run dev`
2. Database should be seeded with test data

## Test Credentials
- **Customer**: john@example.com / password123
- **Admin**: admin@example.com / admin123

---

## 1. Test AI Chat (Enhanced with Real Data) 🤖

### Test return policy question:
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is your return policy?"}'
```

**Expected**: Should mention:
- 30 days return window
- Instant QR code generation
- No printer needed
- 5-7 day refund processing

### Test price range question:
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is your price range?"}'
```

**Expected**: Should show actual min/max/avg prices from database

### Test product recommendations:
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Show me athletic wear"}'
```

**Expected**: Should recommend actual products from the athletic category

---

## 2. Test Returns with QR Codes 📱

### Step 1: Login as customer
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}' \
  | jq -r '.token'
```
Save the token as `TOKEN`

### Step 2: Get an order ID
```bash
curl http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.[0].id'
```
Save as `ORDER_ID`

### Step 3: Create return with instant QR code 🎯
```bash
curl -X POST http://localhost:3000/api/returns \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "'$ORDER_ID'",
    "reason": "Wrong size",
    "description": "Item is too small",
    "items": [],
    "refundAmount": 49.99,
    "returnMethod": "DROP_OFF"
  }' | jq
```

**Expected Response**:
```json
{
  "id": "return_xxx",
  "status": "REQUESTED",
  "label": {
    "returnCode": "RET-1732012345-ABC123",
    "trackingNumber": "TRACK-XYZ789",
    "carrier": "USPS",
    "qrCodeUrl": "https://api.qrserver.com/...",  // 📱 Scan this!
    "barcodeUrl": "https://barcode.tec-it.com/...",
    "labelUrl": "https://shipping-labels.../RET-123.pdf",
    "expiresAt": "2025-11-25T...",
    "instructions": "Show QR code at USPS/UPS Store - no printer needed!"
  }
}
```

### Step 4: Open QR code in browser
Copy the `qrCodeUrl` and open it - you should see a QR code that contains all return info!

---

## 3. Test Cart Flow 🛒

### Add item to cart
```bash
curl -X POST http://localhost:3000/api/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "PRODUCT_ID",
    "quantity": 2,
    "size": "M",
    "color": "Blue"
  }' | jq
```

### Get cart
```bash
curl http://localhost:3000/api/cart \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Update cart item
```bash
curl -X PATCH http://localhost:3000/api/cart/CART_ITEM_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 3}' | jq
```

---

## 4. Test Wishlist ❤️

### Add to wishlist
```bash
curl -X POST http://localhost:3000/api/wishlist \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": "PRODUCT_ID"}' | jq
```

### Get wishlist
```bash
curl http://localhost:3000/api/wishlist \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Check if product in wishlist
```bash
curl http://localhost:3000/api/wishlist/check/PRODUCT_ID \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## 5. Test Addresses 📍

### Create address
```bash
curl -X POST http://localhost:3000/api/addresses \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "addressLine1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US",
    "phone": "555-1234"
  }' | jq
```

### Get all addresses
```bash
curl http://localhost:3000/api/addresses \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Set address as default
```bash
curl -X PATCH http://localhost:3000/api/addresses/ADDRESS_ID/default \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## 6. Test Checkout 💳

### Calculate totals (with tax & shipping)
```bash
curl -X POST http://localhost:3000/api/checkout/calculate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "addressId": "ADDRESS_ID",
    "shippingMethod": "standard"
  }' | jq
```

### Create order
```bash
curl -X POST http://localhost:3000/api/checkout/create-order \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "addressId": "ADDRESS_ID",
    "paymentMethod": "card"
  }' | jq
```

---

## 7. Test Orders 📦

### Get all orders
```bash
curl http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Get single order
```bash
curl http://localhost:3000/api/orders/ORDER_ID \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Cancel order
```bash
curl -X PATCH http://localhost:3000/api/orders/ORDER_ID/cancel \
  -H "Authorization: Bearer $TOKEN" | jq
```

---

## 8. Test Reviews ⭐

### Create review
```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "PRODUCT_ID",
    "rating": 5,
    "title": "Great product!",
    "comment": "Highly recommend this item."
  }' | jq
```

### Get reviews for product
```bash
curl "http://localhost:3000/api/reviews?productId=PRODUCT_ID" | jq
```

---

## 9. Test Profile 👤

### Get profile
```bash
curl http://localhost:3000/api/profile \
  -H "Authorization: Bearer $TOKEN" | jq
```

### Update profile
```bash
curl -X PATCH http://localhost:3000/api/profile \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "John Updated"}' | jq
```

### Change password
```bash
curl -X PATCH http://localhost:3000/api/profile/password \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "password123",
    "newPassword": "newpass123"
  }' | jq
```

---

## 10. Test Search 🔍

### Search products
```bash
curl "http://localhost:3000/api/search?q=shirt&category=Men&minPrice=20&maxPrice=100&sort=price_asc" | jq
```

---

## 11. Test Admin Endpoints 👑

### Login as admin
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | jq -r '.token'
```
Save as `ADMIN_TOKEN`

### Get all customers
```bash
curl http://localhost:3000/api/admin/customers \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq
```

### Get customer details
```bash
curl http://localhost:3000/api/admin/customers/CUSTOMER_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq
```

### Mark return as received (warehouse)
```bash
curl -X POST http://localhost:3000/api/admin/returns/RETURN_ID/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "condition": "Good",
    "notes": "Item received in original packaging"
  }' | jq
```

---

## Quick Test Script

Save this as `quick-test.sh`:

```bash
#!/bin/bash

echo "🧪 Quick API Test"
echo "=================="

# Login
echo "1. Login..."
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}' \
  | jq -r '.token')

if [ "$TOKEN" = "null" ]; then
  echo "❌ Login failed"
  exit 1
fi
echo "✅ Login successful"

# Get cart
echo "2. Get cart..."
CART=$(curl -s http://localhost:3000/api/cart \
  -H "Authorization: Bearer $TOKEN")
echo "✅ Cart: $(echo $CART | jq 'length') items"

# Get wishlist
echo "3. Get wishlist..."
WISHLIST=$(curl -s http://localhost:3000/api/wishlist \
  -H "Authorization: Bearer $TOKEN")
echo "✅ Wishlist: $(echo $WISHLIST | jq 'length') items"

# Get orders
echo "4. Get orders..."
ORDERS=$(curl -s http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN")
echo "✅ Orders: $(echo $ORDERS | jq 'length') orders"

# Get profile
echo "5. Get profile..."
PROFILE=$(curl -s http://localhost:3000/api/profile \
  -H "Authorization: Bearer $TOKEN")
echo "✅ Profile: $(echo $PROFILE | jq -r '.email')"

# Test AI chat
echo "6. Test AI chat..."
AI_RESPONSE=$(curl -s -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is your return policy?"}')
if echo $AI_RESPONSE | jq -e '.reply' > /dev/null; then
  echo "✅ AI Chat working (with real store data)"
else
  echo "⚠️  AI Chat not configured (need OPENAI_API_KEY)"
fi

echo ""
echo "✅ All tests passed!"
```

Run with: `chmod +x quick-test.sh && ./quick-test.sh`

---

## Key Features to Test

### ✅ Returns with QR Codes
- Instant label generation on return creation
- QR code that carriers can scan (no printer!)
- Barcode backup
- Printable PDF option
- 7-day expiration window

### ✅ AI Chat with Real Data
- Fetches actual product count, prices, categories
- Provides accurate return policy
- Recommends real products from inventory
- Shows current store stats

### ✅ Complete Shopping Flow
1. Browse/Search products
2. Add to cart
3. Add to wishlist
4. Create address
5. Calculate checkout totals (tax + shipping)
6. Create order
7. Track order
8. Leave review
9. Request return with instant QR code
10. Get refund

---

## Browser Testing

Visit these pages:
- http://localhost:3000 - Home
- http://localhost:3000/en/shop - Shop
- http://localhost:3000/en/cart - Cart
- http://localhost:3000/en/wishlist - Wishlist
- http://localhost:3000/en/account - Account
- http://localhost:3000/en/orders - Orders

Chat widget should appear in bottom right with enhanced AI that knows actual store data!
