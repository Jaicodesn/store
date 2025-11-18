# Database Architecture & User Flows

## 📊 Database Tables Overview

### **Core Tables**

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| **User** | Authentication only | email, password, role |
| **Customer** | Customer profile & metrics | name, phone, loyaltyPoints, totalSpent |
| **Admin** | Admin profile & permissions | department, permissions[], isActive |
| **Product** | Product catalog | name, price, stock, images[], category |
| **Order** | Order records | orderNumber, status, total, payment |
| **OrderItem** | Items in each order | productId, quantity, price, size, color |
| **CartItem** | Shopping cart (DB) | customerId, productId, quantity |
| **Wishlist** | Saved items | customerId, productId |
| **Review** | Product reviews | customerId, productId, rating, comment |
| **Address** | Shipping addresses | customerId, addressLine1, city, state |
| **Return** | Return requests | orderId, status, refundAmount |
| **UserPreference** | Browsing history | viewedProducts[], searchHistory[] |

---

## 🔄 End-to-End User Flows

---

## 1️⃣ **GUEST USER FLOW**

```
┌─────────────────────────────────────────────────────────────────┐
│                        GUEST BROWSING                            │
└─────────────────────────────────────────────────────────────────┘

START: Visit website
  ↓
┌─────────────────────┐
│  No Authentication  │  ← No User record created yet
│  Browse Products    │
└─────────────────────┘
  ↓
[View Products] → Query: Product table
  │               ├─ Filter by category
  │               ├─ Search by name/tags
  │               └─ Fetch images[], price, stock
  ↓
[Add to Cart] → Store in localStorage ONLY
  │              Key: 'vasudha_cart'
  │              No DB write yet
  ↓
┌─────────────────────────────────────────────────────────────────┐
│ CHECKOUT DECISION                                                │
├─────────────────────────────────────────────────────────────────┤
│ Option A: Continue as Guest                                      │
│   ↓                                                              │
│   POST /api/auth/guest                                           │
│   ↓                                                              │
│   CREATE User (role=GUEST, password=null, email=generated)      │
│   CREATE Customer (isGuest=true, guestExpiry=7days)             │
│   ↓                                                              │
│   Return JWT token (24h expiry)                                 │
│   ↓                                                              │
│   [Place Order] → Create Order record                           │
│                   customerId = guest customer                    │
│                   paymentStatus = PENDING                        │
│   ↓                                                              │
│   Order placed, email sent                                       │
│                                                                  │
│ Option B: Sign Up                                                │
│   ↓                                                              │
│   POST /api/auth/signup                                          │
│   ↓                                                              │
│   CREATE User (role=CUSTOMER, email, password)                  │
│   CREATE Customer (isGuest=false, name, phone)                  │
│   ↓                                                              │
│   Migrate cart from localStorage → CartItem table               │
│   ↓                                                              │
│   Return JWT + user data                                         │
│   ↓                                                              │
│   Now full customer (see Customer Flow below)                   │
└─────────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ User (if checkout)
✓ Customer (if checkout)
✓ Order (if order placed)
✓ OrderItem (order details)
✓ Product (read only)
```

---

## 2️⃣ **REGISTERED CUSTOMER FLOW**

```
┌─────────────────────────────────────────────────────────────────┐
│                    CUSTOMER JOURNEY                              │
└─────────────────────────────────────────────────────────────────┘

START: Login
  ↓
POST /api/auth/login
  ↓
Query: User (email + password)
  ├─ Check: role = CUSTOMER
  ├─ Join: Customer table (get name, phone, loyaltyPoints)
  └─ Return: JWT token + customer data
  ↓
Store: localStorage ('vasudha_token', 'vasudha_user')
  ↓
┌──────────────────────────────────────────────────────────────┐
│ SHOPPING FLOW                                                 │
├──────────────────────────────────────────────────────────────┤
│ [Browse Products]                                             │
│   ↓                                                           │
│   Query: Product.findMany({ where: { stock > 0 } })         │
│   Display: images, price, stock, sizes[], colors[]           │
│                                                               │
│ [Add to Cart]                                                 │
│   ↓                                                           │
│   Option A: localStorage (fast, offline-capable)             │
│   Option B: CartItem.create({ customerId, productId, qty })  │
│   ↓                                                           │
│   Cart counter updates (event: 'cartUpdated')                │
│                                                               │
│ [Add to Wishlist]                                             │
│   ↓                                                           │
│   POST /api/wishlist                                          │
│   Wishlist.create({ customerId, productId })                 │
│                                                               │
│ [Write Review]                                                │
│   ↓                                                           │
│   POST /api/reviews                                           │
│   Review.create({ customerId, productId, rating, comment })  │
│   verified = true (if order exists)                          │
└──────────────────────────────────────────────────────────────┘
  ↓
┌──────────────────────────────────────────────────────────────┐
│ CHECKOUT FLOW                                                 │
├──────────────────────────────────────────────────────────────┤
│ [View Cart]                                                   │
│   ↓                                                           │
│   Calculate: subtotal, GST (18%), shipping (₹50 or free)    │
│                                                               │
│ [Select/Add Address]                                          │
│   ↓                                                           │
│   Query: Address.findMany({ where: { customerId } })         │
│   OR                                                          │
│   POST: Address.create({ customerId, addressLine1, city... })│
│                                                               │
│ [Choose Payment Method]                                       │
│   Options: CARD, UPI, COD                                     │
│   ↓                                                           │
│   POST /api/payment/create-intent                             │
│   (if CARD/UPI)                                               │
│                                                               │
│ [Place Order]                                                 │
│   ↓                                                           │
│   TRANSACTION START                                           │
│   ├─ Order.create({                                           │
│   │    customerId,                                            │
│   │    orderNumber: "ORD-" + timestamp,                      │
│   │    status: PENDING,                                       │
│   │    paymentStatus: PENDING,                                │
│   │    total, tax, shipping,                                  │
│   │    shippingAddress, billingAddress                        │
│   │  })                                                       │
│   │                                                           │
│   ├─ OrderItem.createMany([                                   │
│   │    { orderId, productId, quantity, price, size, color }, │
│   │    ...more items                                          │
│   │  ])                                                       │
│   │                                                           │
│   ├─ Product.update({ stock: stock - quantity })             │
│   │   (for each item)                                         │
│   │                                                           │
│   ├─ Customer.update({                                        │
│   │    totalSpent: +total,                                    │
│   │    orderCount: +1,                                        │
│   │    loyaltyPoints: +Math.floor(total/100)                 │
│   │  })                                                       │
│   │                                                           │
│   └─ CartItem.deleteMany({ where: { customerId } })          │
│       (clear cart)                                            │
│   TRANSACTION END                                             │
│   ↓                                                           │
│   Return: order confirmation + orderNumber                    │
│   Email: order confirmation sent                              │
└──────────────────────────────────────────────────────────────┘
  ↓
┌──────────────────────────────────────────────────────────────┐
│ POST-ORDER FLOW                                               │
├──────────────────────────────────────────────────────────────┤
│ [Track Order]                                                 │
│   ↓                                                           │
│   GET /api/orders/[id]                                        │
│   Query: Order.findUnique({                                   │
│            where: { id },                                     │
│            include: { items: true }                           │
│          })                                                   │
│   Display: status, trackingNumber, carrier                    │
│                                                               │
│ [Request Return]                                              │
│   ↓                                                           │
│   POST /api/returns                                           │
│   Return.create({                                             │
│     orderId,                                                  │
│     reason, description,                                      │
│     items: [selected items],                                  │
│     status: REQUESTED,                                        │
│     refundAmount                                              │
│   })                                                          │
│   ↓                                                           │
│   Admin notification sent                                     │
│                                                               │
│ [View Order History]                                          │
│   ↓                                                           │
│   GET /api/orders                                             │
│   Query: Order.findMany({                                     │
│            where: { customerId },                             │
│            orderBy: { createdAt: 'desc' },                    │
│            include: { items: true }                           │
│          })                                                   │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ User (auth)
✓ Customer (profile, metrics)
✓ Product (catalog)
✓ CartItem (shopping cart)
✓ Wishlist (saved items)
✓ Review (feedback)
✓ Address (shipping)
✓ Order (purchases)
✓ OrderItem (order details)
✓ Return (refund requests)
✓ UserPreference (tracking)
```

---

## 3️⃣ **ADMIN FLOW** (Department-Specific)

```
┌─────────────────────────────────────────────────────────────────┐
│                    ADMIN AUTHENTICATION                          │
└─────────────────────────────────────────────────────────────────┘

START: Admin Login
  ↓
POST /api/auth/login
  ↓
Query: User.findUnique({
         where: { email },
         include: { admin: true }
       })
  ↓
Check: role = ADMIN
  ↓
Get Admin data:
  ├─ admin.id
  ├─ admin.department (CONTENT, WAREHOUSE, SHIPPING, etc.)
  ├─ admin.permissions[] (array of permission strings)
  └─ admin.isActive (must be true)
  ↓
Generate JWT:
  {
    id: user.id,
    email: user.email,
    role: 'ADMIN',
    adminId: admin.id,
    department: admin.department,
    permissions: admin.permissions
  }
  ↓
Return: JWT + admin data
  ↓
Store: localStorage + set Bearer token for API calls
```

### **A. CONTENT TEAM FLOW**

```
Permissions: [
  'products.view',
  'products.create', 
  'products.update',
  'products.inventory',
  'analytics.view'
]

┌──────────────────────────────────────────────────────────────┐
│ [Manage Products]                                             │
│   ↓                                                           │
│   GET /api/admin/products                                     │
│   ├─ Check: hasPermission('products.view')                   │
│   └─ Query: Product.findMany()                               │
│                                                               │
│ [Update Product]                                              │
│   ↓                                                           │
│   PATCH /api/admin/products/[id]                              │
│   ├─ Check: hasPermission('products.update')                 │
│   └─ Product.update({                                         │
│        name, description, images[], price, stock              │
│      })                                                       │
│   Audit: Log admin.email + action                            │
│                                                               │
│ [Upload Images]                                               │
│   ↓                                                           │
│   POST /api/admin/products/[id]/images                        │
│   ├─ Check: hasPermission('products.update')                 │
│   ├─ Upload to CDN/storage                                    │
│   └─ Product.update({ images: [...existing, newUrl] })       │
│                                                               │
│ [Manage Inventory]                                            │
│   ↓                                                           │
│   PATCH /api/admin/products/[id]/inventory                    │
│   ├─ Check: hasPermission('products.inventory')              │
│   └─ Product.update({ stock, lowStockAlert })                │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ Product (full CRUD)
✓ Admin (audit logs)
```

### **B. WAREHOUSE TEAM FLOW**

```
Permissions: [
  'orders.view',
  'orders.process',
  'orders.update_status',
  'products.view',
  'products.inventory'
]

┌──────────────────────────────────────────────────────────────┐
│ [View Pending Orders]                                         │
│   ↓                                                           │
│   GET /api/admin/orders?status=PENDING                        │
│   ├─ Check: hasPermission('orders.view')                     │
│   └─ Query: Order.findMany({                                  │
│              where: { status: 'PENDING' },                    │
│              include: { items: true, customer: true }         │
│            })                                                 │
│                                                               │
│ [Pick & Pack Order]                                           │
│   ↓                                                           │
│   PATCH /api/admin/orders/[id]/warehouse                      │
│   ├─ Check: hasPermission('orders.process')                  │
│   ├─ Verify stock availability                               │
│   │   Product.findMany({ where: { id: in [...itemIds] } })   │
│   ├─ Update order status                                      │
│   │   Order.update({ status: 'PROCESSING', notes })          │
│   └─ Audit: Log warehouse_admin + timestamp                  │
│                                                               │
│ [Mark Ready to Ship]                                          │
│   ↓                                                           │
│   PATCH /api/admin/orders/[id]/status                         │
│   ├─ Check: hasPermission('orders.update_status')            │
│   └─ Order.update({ status: 'PROCESSING' })                  │
│                                                               │
│ [Check Inventory]                                             │
│   ↓                                                           │
│   GET /api/admin/analytics/inventory                          │
│   ├─ Check: hasPermission('products.view')                   │
│   └─ Query: Product.findMany({                                │
│              where: { stock: { lt: lowStockAlert } }          │
│            })                                                 │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ Order (read, update status)
✓ OrderItem (read)
✓ Product (read stock)
✓ Customer (read for shipping info)
```

### **C. SHIPPING TEAM FLOW**

```
Permissions: [
  'orders.view',
  'shipping.view',
  'shipping.update',
  'shipping.dispatch'
]

┌──────────────────────────────────────────────────────────────┐
│ [View Orders Ready to Ship]                                   │
│   ↓                                                           │
│   GET /api/admin/orders?status=PROCESSING                     │
│   ├─ Check: hasPermission('shipping.view')                   │
│   └─ Query: Order.findMany({                                  │
│              where: { status: 'PROCESSING' },                 │
│              include: { customer: true }                      │
│            })                                                 │
│                                                               │
│ [Add Tracking Info]                                           │
│   ↓                                                           │
│   PATCH /api/admin/orders/[id]/shipping                       │
│   ├─ Check: hasPermission('shipping.update')                 │
│   └─ Order.update({                                           │
│        trackingNumber: "TRACK123",                            │
│        carrier: "BlueDart",                                   │
│        status: 'SHIPPED',                                     │
│        updatedAt: now()                                       │
│      })                                                       │
│   Email: Tracking info sent to customer                      │
│                                                               │
│ [Update Delivery Status]                                      │
│   ↓                                                           │
│   PATCH /api/admin/orders/[id]/status                         │
│   ├─ Check: hasPermission('shipping.update')                 │
│   └─ Order.update({ status: 'DELIVERED' })                   │
│   Email: Delivery confirmation sent                          │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ Order (read, update tracking/status)
✓ Customer (read for email)
```

### **D. CUSTOMER SUPPORT TEAM FLOW**

```
Permissions: [
  'orders.view',
  'returns.view',
  'returns.approve',
  'returns.reject',
  'refunds.process',
  'tickets.view',
  'tickets.reply',
  'customers.view'
]

┌──────────────────────────────────────────────────────────────┐
│ [View Return Requests]                                        │
│   ↓                                                           │
│   GET /api/admin/returns?status=REQUESTED                     │
│   ├─ Check: hasPermission('returns.view')                    │
│   └─ Query: Return.findMany({                                 │
│              where: { status: 'REQUESTED' },                  │
│              include: { order: { include: { items: true } } } │
│            })                                                 │
│                                                               │
│ [Approve Return]                                              │
│   ↓                                                           │
│   POST /api/admin/returns/[id]/approve                        │
│   ├─ Check: hasPermission('returns.approve')                 │
│   └─ Return.update({                                          │
│        status: 'APPROVED',                                    │
│        approvedAt: now()                                      │
│      })                                                       │
│   Email: Return approved notification                        │
│                                                               │
│ [Process Refund]                                              │
│   ↓                                                           │
│   POST /api/admin/returns/[id]/refund                         │
│   ├─ Check: hasPermission('refunds.process')                 │
│   ├─ Process payment gateway refund                          │
│   ├─ Return.update({                                          │
│   │    status: 'REFUNDED',                                    │
│   │    refundedAt: now()                                      │
│   │  })                                                       │
│   ├─ Order.update({ paymentStatus: 'REFUNDED' })             │
│   └─ Product.update({ stock: +quantity })                    │
│       (restore inventory)                                     │
│   Email: Refund confirmation sent                            │
│                                                               │
│ [View Customer Profile]                                       │
│   ↓                                                           │
│   GET /api/admin/customers/[id]                               │
│   ├─ Check: hasPermission('customers.view')                  │
│   └─ Query: Customer.findUnique({                             │
│              where: { id },                                   │
│              include: {                                       │
│                orders: true,                                  │
│                addresses: true,                               │
│                reviews: true                                  │
│              }                                                │
│            })                                                 │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ Return (full CRUD)
✓ Order (read, update payment status)
✓ Product (restore stock)
✓ Customer (read profile)
✓ Address (read)
```

### **E. FINANCE TEAM FLOW**

```
Permissions: [
  'orders.view',
  'analytics.view',
  'analytics.finance',
  'analytics.export',
  'refunds.process'
]

┌──────────────────────────────────────────────────────────────┐
│ [View Revenue Dashboard]                                      │
│   ↓                                                           │
│   GET /api/admin/finance/revenue?period=monthly               │
│   ├─ Check: hasPermission('analytics.finance')               │
│   └─ Query: Order.aggregate({                                 │
│              where: {                                         │
│                paymentStatus: 'PAID',                         │
│                createdAt: { gte: startDate }                  │
│              },                                               │
│              _sum: { total: true }                            │
│            })                                                 │
│                                                               │
│ [Generate Financial Report]                                   │
│   ↓                                                           │
│   GET /api/admin/finance/report?start=2024-01-01&end=now     │
│   ├─ Check: hasPermission('analytics.finance')               │
│   └─ Aggregate:                                               │
│       ├─ Total revenue (Order._sum.total)                    │
│       ├─ Total tax (Order._sum.tax)                          │
│       ├─ Total refunds (Return._sum.refundAmount)            │
│       ├─ Net revenue = revenue - refunds                     │
│       └─ Order count by payment method                       │
│                                                               │
│ [Export Data]                                                 │
│   ↓                                                           │
│   GET /api/admin/finance/export?format=csv                    │
│   ├─ Check: hasPermission('analytics.export')                │
│   └─ Generate CSV from Order data                            │
│   Download: financial_report_2024.csv                        │
└──────────────────────────────────────────────────────────────┘

TABLES TOUCHED:
✓ Order (read, aggregations)
✓ Return (read refund data)
✓ Customer (read for analysis)
```

---

## 🔐 Permission Check Flow

```
Every Admin API Request:
  ↓
1. Extract JWT from Authorization: Bearer <token>
  ↓
2. Verify JWT signature
  ↓
3. Decode token → get admin.permissions[]
  ↓
4. Check required permission:
   ├─ If has '*' → ALLOW (super admin)
   ├─ If has exact match → ALLOW
   ├─ If has wildcard 'category.*' → ALLOW
   └─ Otherwise → 403 Forbidden
  ↓
5. Execute database operation
  ↓
6. Log action (admin.email + timestamp + action)
  ↓
7. Return response
```

---

## 📈 Data Relationships

```
User (1:1) ──→ Customer
          └──→ Admin

Customer (1:n) ──→ Order
               ├──→ CartItem
               ├──→ Wishlist
               ├──→ Review
               ├──→ Address
               └──→ UserPreference (1:1)

Order (1:n) ──→ OrderItem
            └──→ Return

Product (1:n) ──→ OrderItem
              ├──→ CartItem
              ├──→ Wishlist
              └──→ Review

Return (n:1) ──→ Order
```

---

## 💾 Data Storage Strategy

| Data Type | Storage | Reason |
|-----------|---------|--------|
| **Authentication** | User table + JWT | Secure, server-validated |
| **Shopping Cart** | localStorage + CartItem | Fast, offline-capable, DB backup |
| **Orders** | Database (Order + OrderItem) | Persistent, transactional |
| **Product Catalog** | Database (Product) | Central source of truth |
| **Session** | JWT + localStorage | Stateless, scalable |
| **Wishlist** | Database (Wishlist) | Cross-device sync |
| **User Preferences** | Database (UserPreference) | Personalization |

---

## 🔄 Key Transactions

### **Place Order Transaction**
```sql
BEGIN;
  INSERT INTO Order (...);
  INSERT INTO OrderItem (...) x N;
  UPDATE Product SET stock = stock - qty WHERE id IN (...);
  UPDATE Customer SET totalSpent = totalSpent + total, orderCount = orderCount + 1;
  DELETE FROM CartItem WHERE customerId = ?;
COMMIT;
```

### **Process Refund Transaction**
```sql
BEGIN;
  UPDATE Return SET status = 'REFUNDED', refundedAt = NOW();
  UPDATE Order SET paymentStatus = 'REFUNDED';
  UPDATE Product SET stock = stock + qty WHERE id IN (...);
  -- External: Process payment gateway refund
COMMIT;
```

---

## 🎯 Summary

**Yes, we have all necessary tables:**
- ✅ **User** - Authentication
- ✅ **Customer** - Profile & metrics
- ✅ **Admin** - Admin management
- ✅ **Product** - Catalog
- ✅ **Order + OrderItem** - Transactions
- ✅ **CartItem** - Shopping cart
- ✅ **Wishlist** - Saved items
- ✅ **Review** - Feedback
- ✅ **Address** - Shipping
- ✅ **Return** - Refunds
- ✅ **UserPreference** - Tracking

**The flows are:**
1. **Guest** → Browse → Guest checkout → Order
2. **Customer** → Login → Shop → Cart → Checkout → Order → Track
3. **Admin** → Login → Permission-based access → Manage operations

Each role has clear boundaries and proper permission controls!
