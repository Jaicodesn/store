# Admin Multi-Region Access System

## Overview

The Vasudha Store platform supports multiple regions (India, US, EU) with separate databases for each region. Admins can have different levels of access across these regions based on their role and responsibilities.

## Region Access Levels

### 1. **GLOBAL Access** 🌍
- **Who**: Super admins, Finance team, C-level executives
- **Can Access**: All regions (India, US, EU)
- **Use Case**: 
  - CEO needs to see global analytics
  - Finance team needs to process refunds across all regions
  - IT team managing infrastructure
- **Example**: 
  ```typescript
  {
    regionAccess: 'GLOBAL',
    allowedRegions: ['india', 'us', 'eu']
  }
  ```

### 2. **REGIONAL Access** 🌏
- **Who**: Regional managers, Multi-region warehouse coordinators
- **Can Access**: Specific regions they manage
- **Use Case**:
  - North America manager handles US + Canada (both use 'us' database)
  - European coordinator manages UK, Germany, France (all use 'eu' database)
  - Asia-Pacific manager handles India operations
- **Example**:
  ```typescript
  {
    regionAccess: 'REGIONAL',
    allowedRegions: ['us', 'eu'], // Can access US and EU, but not India
    primaryRegion: 'us'
  }
  ```

### 3. **SINGLE Access** 🏢
- **Who**: Local staff, warehouse workers, customer support
- **Can Access**: Only their assigned region
- **Use Case**:
  - Mumbai warehouse staff only access India database
  - New York customer support only handles US customers
  - Berlin content team only updates EU products
- **Example**:
  ```typescript
  {
    regionAccess: 'SINGLE',
    allowedRegions: ['india'],
    primaryRegion: 'india'
  }
  ```

## How It Works

### 1. Admin Token Structure

When an admin logs in, their JWT token includes region access information:

```typescript
{
  id: "admin_123",
  email: "warehouse@vasudha.com",
  role: "ADMIN",
  permissions: ["orders.process", "products.inventory"],
  department: "WAREHOUSE",
  regionAccess: "SINGLE",
  allowedRegions: ["india"],
  primaryRegion: "india"
}
```

### 2. Request Verification Flow

```
Client Request → API Route
    ↓
Verify JWT Token
    ↓
Extract Admin Info
    ↓
Get Current Region (from cookie/header/geo)
    ↓
Check: hasRegionAccess(admin, region)?
    ↓
├─ YES → Check Permissions → Process Request
└─ NO  → Return 403 Forbidden
```

### 3. Code Implementation

**API Route Example:**
```typescript
// app/api/admin/products/route.ts
import { verifyAdminPermission } from '@/lib/adminAuth'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { getPrismaClient } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  // Automatically checks BOTH permission AND region access
  const admin = verifyAdminPermission(request, 'products.view')
  
  if (!admin) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Get the region-specific database
  const region = getRegionFromApiRequest(request)
  const prisma = getPrismaClient(region)

  // Query products from this region's database
  const products = await prisma.product.findMany()

  return Response.json({ 
    products,
    region,
    admin: admin.email 
  })
}
```

## Admin Dashboard Behavior

### Single Region Admin
```
Dashboard Shows:
├─ India Region (Active)
└─ [Cannot switch regions]

Products List:
└─ Only Indian products with ₹ pricing
```

### Regional Admin (US + EU)
```
Dashboard Shows:
├─ 🇺🇸 US Region (Active) [Switch]
└─ 🇪🇺 EU Region [Switch]

Region Switcher Dropdown:
├─ United States (Current)
└─ Europe

Products List (US):
└─ US products with $ pricing

Products List (EU):
└─ EU products with € pricing
```

### Global Admin
```
Dashboard Shows:
├─ 🇮🇳 India Region [Switch]
├─ 🇺🇸 US Region (Active) [Switch]
└─ 🇪🇺 EU Region [Switch]

Region Switcher Dropdown:
├─ 🇮🇳 India
├─ 🇺🇸 United States (Current)
└─ 🇪🇺 Europe

Analytics Dashboard:
├─ Global Overview (All Regions Combined)
├─ Region Breakdown
│   ├─ India: ₹1,45,000 revenue
│   ├─ US: $12,500 revenue
│   └─ EU: €8,900 revenue
└─ Cross-Region Insights
```

## Database Schema Addition

Add these fields to the `Admin` model:

```prisma
model Admin {
  id              String           @id @default(cuid())
  userId          String           @unique
  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  name            String
  department      AdminDepartment?
  permissions     String[]
  
  // NEW: Multi-Region Access Fields
  regionAccess    AdminRegionAccess @default(SINGLE)
  allowedRegions  String[]          @default([])  // e.g., ["india", "us"]
  primaryRegion   String            @default("india")
  
  isActive        Boolean          @default(true)
  lastLoginAt     DateTime?
  loginCount      Int              @default(0)
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  
  @@index([userId])
  @@index([department])
  @@index([isActive])
  @@index([regionAccess])
}

enum AdminRegionAccess {
  GLOBAL      // Access all regions
  REGIONAL    // Access multiple specific regions
  SINGLE      // Access only one region
}
```

## Common Scenarios

### Scenario 1: Mumbai Warehouse Manager

**Profile:**
- Name: Raj Patel
- Department: WAREHOUSE
- Region: India only
- Permissions: orders.process, products.inventory, shipping.update

**Access:**
```typescript
{
  regionAccess: 'SINGLE',
  allowedRegions: ['india'],
  primaryRegion: 'india',
  permissions: ['orders.process', 'products.inventory', 'shipping.update']
}
```

**What they see:**
- Only orders from Indian customers
- Only products priced in ₹
- Only Indian warehouses (Mumbai, Delhi, Bangalore)
- Cannot access US or EU data

**What happens if they try to access US database?**
```typescript
// Request to /api/admin/orders?region=us
→ Region check fails
→ Returns 403 Forbidden
→ Error: "You don't have access to the US region"
```

---

### Scenario 2: Global Marketing Manager

**Profile:**
- Name: Sarah Johnson
- Department: CONTENT
- Region: All (global)
- Permissions: products.*, analytics.view

**Access:**
```typescript
{
  regionAccess: 'GLOBAL',
  allowedRegions: ['india', 'us', 'eu'],
  primaryRegion: 'us',
  permissions: ['products.*', 'analytics.view']
}
```

**What they see:**
- Region switcher with all 3 regions
- Can update product descriptions in any region
- Can see analytics from all regions combined
- Dashboard shows global metrics

**Workflow:**
1. Login → Defaults to US region (primaryRegion)
2. Update US product → Connects to US database
3. Switch to India region → Dashboard refreshes with Indian data
4. Update Indian product → Connects to India database
5. View global analytics → Aggregates data from all 3 databases

---

### Scenario 3: European Logistics Coordinator

**Profile:**
- Name: Klaus Schmidt
- Department: SHIPPING
- Region: Europe only
- Permissions: shipping.*, orders.view

**Access:**
```typescript
{
  regionAccess: 'SINGLE',
  allowedRegions: ['eu'],
  primaryRegion: 'eu',
  permissions: ['shipping.*', 'orders.view']
}
```

**What they see:**
- Only EU orders and shipments
- Only EU warehouses (London, Berlin, Paris)
- Prices in € (Euro)
- No access to India or US data

---

### Scenario 4: Finance Director

**Profile:**
- Name: Maria Garcia
- Department: FINANCE
- Region: All (global) - needs to see all transactions
- Permissions: analytics.*, orders.view, refunds.*

**Access:**
```typescript
{
  regionAccess: 'GLOBAL',
  allowedRegions: ['india', 'us', 'eu'],
  primaryRegion: 'us',
  permissions: ['analytics.*', 'orders.view', 'refunds.*']
}
```

**What they see:**
- Combined financial dashboard
- Revenue by region:
  - India: ₹10,45,000 → $12,500 (converted for display)
  - US: $15,000
  - EU: €8,900 → $9,500 (converted for display)
- Can approve refunds in any region
- Tax reports per region (GST for India, Sales Tax for US, VAT for EU)

---

## Security Considerations

### 1. Region Validation
```typescript
// Always validate region before database access
const region = getRegionFromApiRequest(request)

if (!isValidRegion(region)) {
  return Response.json({ error: 'Invalid region' }, { status: 400 })
}

if (!hasRegionAccess(admin, region)) {
  return Response.json({ error: 'Region access denied' }, { status: 403 })
}
```

### 2. Audit Logging
```typescript
// Log all cross-region access attempts
console.log({
  admin: admin.email,
  action: 'REGION_ACCESS',
  requestedRegion: region,
  allowedRegions: admin.allowedRegions,
  success: hasRegionAccess(admin, region),
  timestamp: new Date()
})
```

### 3. Token Expiry
- Admin tokens expire after 24 hours
- Region access is re-validated on each request
- Cannot modify token to gain region access (JWT signature verification)

## Frontend Implementation

### Region Switcher Component

```tsx
// components/admin/RegionSwitcher.tsx
'use client'

import { useRegion } from '@/components/RegionProvider'
import { getAdminAccessibleRegions } from '@/lib/adminAuth'

export function AdminRegionSwitcher({ admin }) {
  const { region, setRegion } = useRegion()
  const accessibleRegions = getAdminAccessibleRegions(admin)

  if (accessibleRegions.length === 1) {
    // Single region access - no switcher needed
    return (
      <div className="text-sm text-gray-500">
        {getRegionDisplayName(region)}
      </div>
    )
  }

  return (
    <select
      value={region}
      onChange={(e) => setRegion(e.target.value as RegionCode)}
      className="border rounded px-3 py-2"
    >
      {accessibleRegions.map(r => (
        <option key={r} value={r}>
          {getRegionDisplayName(r)}
        </option>
      ))}
    </select>
  )
}
```

## Testing Multi-Region Access

### Test Case 1: Single Region Admin
```bash
# Login as Mumbai warehouse manager
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"warehouse.mumbai@vasudha.com", "password":"test123"}'

# Try to access Indian products (should work)
curl http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Cookie: vasudha_region=india"
# Response: 200 OK with Indian products

# Try to access US products (should fail)
curl http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Cookie: vasudha_region=us"
# Response: 403 Forbidden - "Region access denied"
```

### Test Case 2: Global Admin
```bash
# Login as global admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vasudha.com", "password":"admin123"}'

# Access India
curl http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Cookie: vasudha_region=india"
# Response: 200 OK with Indian products

# Access US
curl http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Cookie: vasudha_region=us"
# Response: 200 OK with US products

# Access EU
curl http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Cookie: vasudha_region=eu"
# Response: 200 OK with EU products
```

## Migration Guide

### Step 1: Update Database Schema
```bash
# Add new fields to Admin model
npx prisma migrate dev --name add_admin_region_access
```

### Step 2: Update Existing Admins
```typescript
// prisma/scripts/add-region-access.ts
import { prisma } from '../lib/prisma'

async function updateAdmins() {
  // Set all existing admins to SINGLE region (India)
  await prisma.admin.updateMany({
    data: {
      regionAccess: 'SINGLE',
      allowedRegions: ['india'],
      primaryRegion: 'india'
    }
  })

  // Upgrade specific admins to GLOBAL
  await prisma.admin.updateMany({
    where: {
      department: { in: ['SUPER_ADMIN', 'FINANCE'] }
    },
    data: {
      regionAccess: 'GLOBAL',
      allowedRegions: ['india', 'us', 'eu']
    }
  })

  console.log('✓ Admin region access updated')
}

updateAdmins()
```

### Step 3: Update JWT Token Generation
```typescript
// app/api/auth/login/route.ts
const token = jwt.sign(
  {
    id: user.id,
    email: user.email,
    role: user.role,
    adminId: admin.id,
    department: admin.department,
    permissions: admin.permissions,
    // NEW: Add region access info
    regionAccess: admin.regionAccess,
    allowedRegions: admin.allowedRegions,
    primaryRegion: admin.primaryRegion
  },
  JWT_SECRET,
  { expiresIn: '24h' }
)
```

## Best Practices

1. **Default to Least Privilege**: New admins get SINGLE region access by default
2. **Audit Global Access**: Log all actions by GLOBAL admins
3. **Separate Super Admins**: Keep a small list of GLOBAL admins
4. **Regional Teams**: Most admins should be SINGLE or REGIONAL
5. **Review Quarterly**: Review admin access every 3 months
6. **Emergency Access**: Have a break-glass GLOBAL admin for emergencies

## Summary

✅ **Three Access Levels**: GLOBAL, REGIONAL, SINGLE  
✅ **Database Isolation**: Each region has separate database  
✅ **Automatic Validation**: Region access checked on every request  
✅ **Flexible Permissions**: Combine with existing permission system  
✅ **Secure by Default**: Cannot bypass region restrictions  
✅ **Audit Trail**: All access attempts logged  

This system ensures that admins only see and modify data for regions they're responsible for, improving security and reducing errors.
