# Missing API Routes - Complete RBAC Audit

## What Was Missing Earlier

### Product Management (Admin - Content Team)
❌ **Missing:**
- `POST /api/admin/products` - Create new products
- `GET /api/admin/products` - List all products
- `GET /api/admin/products/:id` - View single product details
- `DELETE /api/admin/products/:id` - Delete products

✅ **Existed:**
- `PATCH /api/admin/products/:id` - Update products (only this one existed)

**Status:** ✅ **FIXED** - All product CRUD endpoints now implemented

---

## Complete Missing API Routes

### 1. Customer Cart Management (Guest/Customer)
❌ **MISSING - All cart API routes:**
- `GET /api/cart` - Get customer's cart
- `POST /api/cart` - Add item to cart
- `PATCH /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear entire cart

**Required Permissions:** 
- Guest: Allowed (uses localStorage)
- Customer: Allowed (uses database)

---

### 2. Customer Wishlist Management (Customer Only)
❌ **MISSING - All wishlist API routes:**
- `GET /api/wishlist` - Get customer's wishlist
- `POST /api/wishlist` - Add product to wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist
- `GET /api/wishlist/check/:productId` - Check if product in wishlist

**Required Permissions:** Customer only (requires authentication)

---

### 3. Customer Address Management (Customer Only)
❌ **MISSING - All address API routes:**
- `GET /api/addresses` - List customer's addresses
- `POST /api/addresses` - Add new address
- `PATCH /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address
- `PATCH /api/addresses/:id/default` - Set default address

**Required Permissions:** Customer only (requires authentication)

---

### 4. Customer Reviews (Customer Only)
❌ **MISSING - All review API routes:**
- `GET /api/reviews?productId=:id` - Get product reviews
- `POST /api/reviews` - Create review (verified purchase)
- `PATCH /api/reviews/:id` - Update own review
- `DELETE /api/reviews/:id` - Delete own review

**Required Permissions:** Customer only (requires authentication + purchase verification)

---

### 5. Customer Orders (Customer Only)
❌ **MISSING - Customer-facing order routes:**
- `GET /api/orders` - List customer's orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order (checkout)
- `PATCH /api/orders/:id/cancel` - Cancel order

**Required Permissions:** Customer only (requires authentication)

**Note:** Admin order routes exist, but customer-facing routes are missing

---

### 6. Customer Profile (Customer Only)
❌ **MISSING - Profile management routes:**
- `GET /api/profile` - Get customer profile
- `PATCH /api/profile` - Update customer profile
- `PATCH /api/profile/password` - Change password
- `DELETE /api/profile` - Delete account

**Required Permissions:** Customer only (requires authentication)

---

### 7. Admin - Customer Management
❌ **MISSING - Admin customer routes:**
- `GET /api/admin/customers` - List all customers
- `GET /api/admin/customers/:id` - Get customer details
- `PATCH /api/admin/customers/:id` - Update customer info
- `DELETE /api/admin/customers/:id` - Delete customer (GDPR)
- `GET /api/admin/customers/:id/orders` - Customer order history
- `GET /api/admin/customers/analytics` - Customer analytics

**Required Permissions:** 
- `customers.view` - View customers
- `customers.edit` - Edit customer info
- `customers.delete` - Delete customer (super admin only)

---

### 8. Search & Filtering (Guest/Customer)
❌ **MISSING - Search routes:**
- `GET /api/search?q=query` - Search products
- `GET /api/search/suggestions?q=query` - Search autocomplete
- `GET /api/filters/categories` - Get all categories
- `GET /api/filters/brands` - Get all brands
- `GET /api/filters/price-range` - Get price range

**Required Permissions:** Public (no auth required)

---

### 9. Checkout Process (Customer/Guest)
❌ **MISSING - Checkout routes:**
- `POST /api/checkout/validate` - Validate cart items
- `POST /api/checkout/calculate` - Calculate totals with tax
- `POST /api/checkout/create-order` - Create order
- `POST /api/checkout/guest` - Guest checkout

**Required Permissions:** Guest/Customer (guest requires guest token)

---

### 10. Admin - Inventory Management
❌ **MISSING - Inventory-specific routes:**
- `GET /api/admin/inventory/low-stock` - Low stock products
- `PATCH /api/admin/inventory/:productId/adjust` - Adjust stock
- `GET /api/admin/inventory/history` - Stock history
- `POST /api/admin/inventory/bulk-update` - Bulk stock update

**Required Permissions:** `products.inventory`

---

### 11. Admin - User Management
❌ **MISSING - Admin user management:**
- `GET /api/admin/admins` - List all admins
- `POST /api/admin/admins` - Create new admin
- `GET /api/admin/admins/:id` - Get admin details
- `PATCH /api/admin/admins/:id` - Update admin
- `DELETE /api/admin/admins/:id` - Delete admin
- `PATCH /api/admin/admins/:id/permissions` - Update permissions
- `PATCH /api/admin/admins/:id/activate` - Activate/deactivate

**Required Permissions:**
- `admins.view` - View admins
- `admins.create` - Create admins
- `admins.edit` - Edit admins
- `admins.delete` - Delete admins
- `admins.permissions` - Manage permissions

---

### 12. Notifications (Customer/Admin)
❌ **MISSING - Notification routes:**
- `GET /api/notifications` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification
- `POST /api/admin/notifications/broadcast` - Send broadcast

**Required Permissions:**
- Customer: Own notifications
- Admin: `notifications.send` for broadcast

---

### 13. Admin - Shipping Labels
❌ **MISSING - Shipping label generation:**
- `POST /api/admin/orders/:id/label` - Generate shipping label
- `GET /api/admin/orders/:id/label` - Get label PDF
- `POST /api/admin/orders/:id/pickup` - Schedule pickup

**Required Permissions:** `shipping.dispatch`

---

### 14. Coupons & Discounts (Customer/Admin)
❌ **MISSING - Coupon routes:**
- `POST /api/coupons/validate` - Validate coupon code
- `GET /api/admin/coupons` - List all coupons
- `POST /api/admin/coupons` - Create coupon
- `PATCH /api/admin/coupons/:id` - Update coupon
- `DELETE /api/admin/coupons/:id` - Delete coupon

**Required Permissions:**
- Customer: Public for validation
- Admin: `coupons.manage`

---

### 15. Tracking (Customer)
❌ **MISSING - Order tracking:**
- `GET /api/tracking/:orderNumber` - Track order (public)
- `GET /api/tracking/:orderNumber/history` - Tracking history

**Required Permissions:** Public (anyone with order number)

---

## Summary by User Type

### Guest User - Missing Routes (9 categories)
1. ❌ Cart management (localStorage + optional sync)
2. ❌ Search & filtering
3. ❌ Guest checkout
4. ❌ Order tracking (with order number)
5. ❌ Coupon validation

### Customer User - Missing Routes (15 categories)
1. ❌ Cart management (database-backed)
2. ❌ Wishlist management
3. ❌ Address management
4. ❌ Review management
5. ❌ Order history & details
6. ❌ Profile management
7. ❌ Password change
8. ❌ Account deletion
9. ❌ Search & filtering
10. ❌ Checkout process
11. ❌ Order tracking
12. ❌ Coupon validation
13. ❌ Notifications
14. ❌ Return requests (exists but limited)

### Admin User - Missing Routes (12 categories)

**Content Team:**
1. ✅ Product CRUD (NOW COMPLETE)
2. ❌ Inventory management (bulk operations)
3. ❌ Category management

**Warehouse Team:**
1. ✅ Order processing (EXISTS)
2. ❌ Inventory adjustment logs

**Shipping Team:**
1. ✅ Shipping updates (EXISTS)
2. ❌ Label generation
3. ❌ Pickup scheduling

**Customer Support:**
1. ✅ Returns/refunds (EXISTS)
2. ✅ Tickets (EXISTS)
3. ❌ Customer management

**Finance:**
1. ✅ Analytics (EXISTS)
2. ❌ Coupon management

**Super Admin:**
1. ❌ Admin user management
2. ❌ Permissions management
3. ❌ System settings
4. ❌ Audit logs

---

## Priority Levels

### 🔴 Critical (Must Have for MVP)
1. **Customer Cart API** - Essential for e-commerce
2. **Customer Wishlist API** - Standard feature
3. **Customer Address API** - Required for checkout
4. **Customer Orders API** - Essential for order history
5. **Checkout API** - Core checkout functionality
6. **Search API** - Basic search functionality

### 🟡 High Priority (Important for Launch)
1. **Customer Reviews API**
2. **Customer Profile API**
3. **Admin Customer Management**
4. **Order Tracking API**
5. **Coupon Validation API**

### 🟢 Medium Priority (Post-Launch)
1. **Notifications API**
2. **Admin Inventory Bulk Operations**
3. **Shipping Label Generation**
4. **Admin User Management**

### 🔵 Low Priority (Future Enhancement)
1. **Search Suggestions/Autocomplete**
2. **Audit Logs**
3. **System Settings UI**

---

## Implementation Plan

### Phase 1: Customer Essentials (Week 1)
- [ ] Cart API (CRUD)
- [ ] Wishlist API (CRUD)
- [ ] Address API (CRUD)
- [ ] Orders API (List, View, Create)
- [ ] Checkout API (Calculate, Create Order)

### Phase 2: Customer Experience (Week 2)
- [ ] Reviews API (CRUD)
- [ ] Profile API (View, Update, Password)
- [ ] Search API (Products, Filters)
- [ ] Tracking API (Public order tracking)
- [ ] Coupons API (Validation)

### Phase 3: Admin Enhancements (Week 3)
- [ ] Customer Management API (View, Edit)
- [ ] Inventory Bulk Operations
- [ ] Shipping Labels
- [ ] Notifications System

### Phase 4: Admin Complete (Week 4)
- [ ] Admin User Management
- [ ] Permissions Management
- [ ] Audit Logs
- [ ] System Configuration

---

## Route Protection Summary

### Public Routes (No Auth Required)
```typescript
- GET /api/products
- GET /api/products/:id
- GET /api/search
- GET /api/filters/*
- POST /api/coupons/validate
- GET /api/tracking/:orderNumber
- GET /api/health
- GET /api/ready
```

### Guest Routes (Guest Token Required)
```typescript
- POST /api/auth/guest (creates guest token)
- POST /api/checkout/guest
```

### Customer Routes (Customer JWT Required)
```typescript
- GET /api/cart
- POST /api/cart
- PATCH /api/cart/:id
- DELETE /api/cart/:id
- GET /api/wishlist
- POST /api/wishlist
- DELETE /api/wishlist/:id
- GET /api/addresses
- POST /api/addresses
- PATCH /api/addresses/:id
- DELETE /api/addresses/:id
- GET /api/orders
- GET /api/orders/:id
- POST /api/orders
- PATCH /api/orders/:id/cancel
- GET /api/profile
- PATCH /api/profile
- POST /api/reviews
- PATCH /api/reviews/:id
- DELETE /api/reviews/:id
```

### Admin Routes (Admin JWT + Specific Permission)
```typescript
// Products (products.view, products.create, products.update, products.delete)
- GET /api/admin/products
- POST /api/admin/products
- PATCH /api/admin/products/:id
- DELETE /api/admin/products/:id

// Orders (orders.view, orders.process, orders.update_status)
- GET /api/admin/orders
- PATCH /api/admin/orders/:id

// Customers (customers.view, customers.edit, customers.delete)
- GET /api/admin/customers
- PATCH /api/admin/customers/:id
- DELETE /api/admin/customers/:id

// Returns (returns.view, returns.approve, refunds.process)
- GET /api/admin/returns
- POST /api/admin/returns/:id/approve
- POST /api/admin/returns/:id/refund

// Admins (admins.view, admins.create, admins.edit, admins.delete)
- GET /api/admin/admins
- POST /api/admin/admins
- PATCH /api/admin/admins/:id
- DELETE /api/admin/admins/:id

// Analytics (analytics.view, analytics.finance)
- GET /api/admin/analytics/*
- GET /api/admin/finance/*
```

---

## Next Steps

1. **Review this audit** - Confirm which routes are needed for MVP
2. **Prioritize implementation** - Start with Phase 1 (Customer Essentials)
3. **Create route files** - Use existing admin routes as templates
4. **Add RBAC checks** - Use `verifyAdminPermission()`, `verifyCustomerAuth()`
5. **Test each route** - Ensure proper authorization
6. **Update documentation** - Add API docs for each new route

---

## Notes

- Cart can work with localStorage (frontend) or database (backend sync)
- Guest checkout requires minimal customer info (email, phone, address)
- All customer routes should check JWT token
- All admin routes should check JWT + specific permission
- Some routes need transaction handling (orders, refunds)
- Consider rate limiting for public routes (search, tracking)
- Add request validation middleware
- Log all admin actions for audit trail
