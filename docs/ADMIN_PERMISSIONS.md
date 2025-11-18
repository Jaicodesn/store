# Admin Permission System

## Overview

This system implements **fine-grained role-based access control (RBAC)** for admin users. Instead of broad roles, admins are assigned specific permissions based on their department and responsibilities.

## Admin Departments

| Department | Primary Responsibilities |
|------------|-------------------------|
| **CONTENT** | Product catalog management, images, descriptions |
| **WAREHOUSE** | Order processing, inventory management, fulfillment |
| **SHIPPING** | Shipping updates, tracking, carrier management |
| **CUSTOMER_SUPPORT** | Returns, refunds, customer tickets, order inquiries |
| **FINANCE** | Financial reports, analytics, revenue tracking |
| **SUPER_ADMIN** | Full system access, admin management |

## Permission Categories

### Product Management
- `products.view` - View product catalog
- `products.create` - **Create new products** ✅
- `products.update` - **Update product details, images, descriptions** ✅
- `products.delete` - Delete products
- `products.inventory` - Manage stock levels

### Order Processing
- `orders.view` - View all orders
- `orders.process` - **Warehouse processing, picking, packing**
- `orders.update_status` - Update order status
- `orders.cancel` - Cancel orders

### Shipping Management
- `shipping.view` - View shipping information
- `shipping.update` - **Update tracking numbers, carrier info**
- `shipping.dispatch` - Mark orders as shipped

### Returns & Refunds
- `returns.view` - View return requests
- `returns.approve` - **Approve return requests**
- `returns.reject` - Reject return requests
- `refunds.process` - **Process refunds**

### Customer Support
- `tickets.view` - View support tickets
- `tickets.reply` - **Reply to customer tickets**
- `tickets.assign` - Assign tickets to agents
- `tickets.close` - Close resolved tickets

### Analytics
- `analytics.view` - View basic analytics
- `analytics.finance` - View financial reports
- `analytics.export` - Export data

### Admin Management
- `admins.view` - View other admins
- `admins.create` - Create new admin users
- `admins.edit` - Edit admin profiles
- `admins.permissions` - Manage admin permissions

## Default Department Permissions

### Content Team
```typescript
[
  'products.view',
  'products.create',    // ✅ CAN CREATE NEW PRODUCTS
  'products.update',    // ✅ CAN UPDATE PRODUCTS
  'products.inventory',
  'analytics.view'
]
```
**Can do:** 
- ✅ Create new products (POST /api/admin/products)
- ✅ Update product details, images, descriptions (PATCH /api/admin/products/:id)
- ✅ Manage inventory levels
- ✅ View analytics

**Cannot do:** Delete products, process orders, handle refunds

### Warehouse Team
```typescript
[
  'orders.view',
  'orders.process',
  'orders.update_status',
  'products.view',
  'products.inventory',
  'shipping.view'
]
```
**Can do:** Pick & pack orders, update order status, check inventory
**Cannot do:** Update product content, process refunds

### Shipping Team
```typescript
[
  'orders.view',
  'shipping.view',
  'shipping.update',
  'shipping.dispatch',
  'analytics.view'
]
```
**Can do:** Update tracking info, mark shipped, manage carriers
**Cannot do:** Process orders, handle refunds

### Customer Support Team
```typescript
[
  'orders.view',
  'orders.update_status',
  'returns.view',
  'returns.approve',
  'returns.reject',
  'refunds.process',
  'tickets.view',
  'tickets.reply',
  'tickets.close',
  'customers.view'
]
```
**Can do:** Handle returns, process refunds, reply to tickets
**Cannot do:** Update product catalog, manage shipping

### Finance Team
```typescript
[
  'orders.view',
  'analytics.view',
  'analytics.finance',
  'analytics.export',
  'refunds.process',
  'customers.view'
]
```
**Can do:** View financial reports, export data, process refunds
**Cannot do:** Process orders, update products

### Super Admin
```typescript
['*'] // Wildcard - full access
```
**Can do:** Everything

## Usage in API Routes

### Basic Permission Check

```typescript
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'

export async function PATCH(request: NextRequest) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_UPDATE)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to update products')
  }

  // Proceed with update...
}
```

### Multiple Permission Check (OR logic)

```typescript
import { verifyAdminAnyPermission } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'

export async function GET(request: NextRequest) {
  // Admin needs either orders.view OR shipping.view
  const admin = verifyAdminAnyPermission(request, [
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.SHIPPING_VIEW
  ])
  
  if (!admin) {
    return forbiddenResponse('Insufficient permissions')
  }

  // Proceed...
}
```

### Multiple Permission Check (AND logic)

```typescript
import { verifyAdminAllPermissions } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'

export async function POST(request: NextRequest) {
  // Admin needs BOTH permissions
  const admin = verifyAdminAllPermissions(request, [
    PERMISSIONS.RETURNS_APPROVE,
    PERMISSIONS.REFUNDS_PROCESS
  ])
  
  if (!admin) {
    return forbiddenResponse('You need both return approval and refund permissions')
  }

  // Proceed...
}
```

## Creating Admin Users

### With Prisma

```typescript
// Create admin user with department permissions
const user = await prisma.user.create({
  data: {
    email: 'content@vasudha.com',
    password: hashedPassword,
    role: 'ADMIN',
    admin: {
      create: {
        name: 'John Doe',
        department: 'CONTENT',
        permissions: [
          'products.view',
          'products.update',
          'products.inventory'
        ]
      }
    }
  }
})
```

### Using Department Presets

```typescript
import { getPermissionsForDepartment } from '@/lib/permissions'

const permissions = getPermissionsForDepartment('CUSTOMER_SUPPORT')

const admin = await prisma.admin.create({
  data: {
    userId: user.id,
    name: 'Jane Smith',
    department: 'CUSTOMER_SUPPORT',
    permissions: [...permissions] // Spread to convert readonly array
  }
})
```

## JWT Token Format

Admin JWT tokens should include:

```typescript
{
  id: 'user-id',
  email: 'admin@example.com',
  role: 'ADMIN',
  adminId: 'admin-record-id',
  department: 'WAREHOUSE',
  permissions: ['orders.view', 'orders.process', 'shipping.view'],
  iat: 1234567890,
  exp: 1234654290
}
```

## Permission Helper Functions

### `hasPermission(permissions, required)`
Check if admin has a specific permission. Supports wildcards.

```typescript
hasPermission(['products.*'], 'products.update') // true
hasPermission(['*'], 'anything') // true
hasPermission(['orders.view'], 'orders.process') // false
```

### `hasAnyPermission(permissions, required[])`
Check if admin has ANY of the required permissions.

```typescript
hasAnyPermission(
  ['orders.view', 'shipping.view'],
  ['orders.process', 'shipping.view']
) // true (has shipping.view)
```

### `hasAllPermissions(permissions, required[])`
Check if admin has ALL required permissions.

```typescript
hasAllPermissions(
  ['returns.approve', 'refunds.process'],
  ['returns.approve', 'refunds.process']
) // true
```

## Migration Guide

### Update Existing Admin API Routes

1. **Identify required permission** for each route
2. **Replace** `verifyAdminToken` with `verifyAdminPermission`
3. **Add specific permission** check

**Before:**
```typescript
const admin = verifyAdminToken(request)
if (!admin) return unauthorizedResponse()
```

**After:**
```typescript
const admin = verifyAdminPermission(request, PERMISSIONS.ORDERS_PROCESS)
if (!admin) return forbiddenResponse('Insufficient permissions')
```

### Update Login Response

When admin logs in, fetch their permissions:

```typescript
const admin = await prisma.admin.findUnique({
  where: { userId: user.id },
  select: { id: true, name: true, department: true, permissions: true }
})

const token = jwt.sign({
  id: user.id,
  email: user.email,
  role: 'ADMIN',
  adminId: admin.id,
  department: admin.department,
  permissions: admin.permissions
}, JWT_SECRET)
```

## Best Practices

1. **Principle of Least Privilege**: Assign only necessary permissions
2. **Audit Logs**: Track who performs sensitive actions using `admin.email`
3. **Regular Reviews**: Periodically review and update permissions
4. **Department-Based**: Start with department presets, customize as needed
5. **Wildcard Sparingly**: Only use `*` for true super admins
6. **isActive Flag**: Disable admins instead of deleting them

## Example Workflows

### Content Manager Updates Product
1. Content manager has `products.update` permission
2. Makes PATCH request to `/api/admin/products/[id]`
3. Route verifies `products.update` permission
4. Update succeeds, logs admin email for audit

### Warehouse Processes Order
1. Warehouse staff has `orders.process` permission
2. Makes PATCH request to `/api/admin/orders/[id]/warehouse`
3. Route verifies `orders.process` permission
4. Order status updated to "PROCESSING"

### Customer Support Handles Return
1. Support agent has `returns.approve` + `refunds.process`
2. Makes POST to `/api/admin/returns/[id]/approve`
3. Route verifies `returns.approve` permission
4. Return approved
5. Makes POST to `/api/admin/returns/[id]/refund`
6. Route verifies `refunds.process` permission
7. Refund processed

## Security Notes

- Permissions are stored in JWT and database
- JWT permissions validated on each request
- Database is source of truth for permission changes
- Tokens should expire regularly (24 hours recommended)
- Use HTTPS in production
- Rate limit admin endpoints
