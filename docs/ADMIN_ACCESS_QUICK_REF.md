# Admin Multi-Region Access - Quick Reference

## 🎯 Three Access Levels

| Level | Icon | Who | Can Access | Database Connections |
|-------|------|-----|------------|---------------------|
| **GLOBAL** | 🌍 | Super Admin, Finance | All regions | India + US + EU |
| **REGIONAL** | 🌏 | Regional Managers | Selected regions | US + EU (example) |
| **SINGLE** | 🏢 | Local Staff | One region only | India only |

---

## 🔐 How Access Control Works

### Step-by-Step Flow

```
1. Admin Login
   ↓
2. JWT Token Generated with:
   - email
   - permissions: ["products.update", "orders.view"]
   - regionAccess: "SINGLE"
   - allowedRegions: ["india"]
   - primaryRegion: "india"
   ↓
3. Admin Makes Request to /api/admin/products
   ↓
4. Middleware Detects Region: "india" (from cookie)
   ↓
5. verifyAdminPermission() checks:
   ✓ Valid JWT token?
   ✓ Has permission "products.view"?
   ✓ Has access to "india" region?
   ↓
6. If ALL checks pass:
   → Connect to India database
   → Fetch products
   → Return response
   
   If ANY check fails:
   → Return 403 Forbidden
```

---

## 📊 Real-World Examples

### Example 1: Mumbai Warehouse Manager (Raj)

**Setup:**
```javascript
{
  name: "Raj Patel",
  email: "raj.warehouse@vasudha.com",
  department: "WAREHOUSE",
  regionAccess: "SINGLE",
  allowedRegions: ["india"],
  primaryRegion: "india",
  permissions: [
    "orders.process",
    "products.inventory",
    "shipping.update"
  ]
}
```

**What Raj Can Do:**
✅ Process orders from Indian customers  
✅ Update inventory in Mumbai warehouse  
✅ Update shipping status for India orders  
✅ View products priced in ₹  

**What Raj CANNOT Do:**
❌ Access US or EU databases  
❌ See orders from US customers  
❌ Update prices (no `products.update` permission)  
❌ Approve refunds (no `refunds.approve` permission)  

**API Request Example:**
```bash
# ✅ This works (accessing India region)
GET /api/admin/orders
Headers:
  Authorization: Bearer RAJ_TOKEN
  Cookie: vasudha_region=india

Response: 200 OK
{
  "orders": [...Indian orders...],
  "region": "india"
}

# ❌ This fails (trying to access US region)
GET /api/admin/orders
Headers:
  Authorization: Bearer RAJ_TOKEN
  Cookie: vasudha_region=us

Response: 403 Forbidden
{
  "error": "You don't have access to the US region"
}
```

---

### Example 2: Global Marketing Manager (Sarah)

**Setup:**
```javascript
{
  name: "Sarah Johnson",
  email: "sarah.marketing@vasudha.com",
  department: "CONTENT",
  regionAccess: "GLOBAL",
  allowedRegions: ["india", "us", "eu"],
  primaryRegion: "us",
  permissions: [
    "products.*",      // All product permissions
    "analytics.view"
  ]
}
```

**What Sarah Can Do:**
✅ Update products in ALL regions  
✅ Switch between India/US/EU dashboards  
✅ View analytics from all regions  
✅ Add new products in any region  

**What Sarah CANNOT Do:**
❌ Process orders (no `orders.process` permission)  
❌ Approve refunds (no `refunds.*` permission)  
❌ Access admin management (no `admin.*` permission)  

**Daily Workflow:**
```
Morning (9 AM Pacific Time):
1. Login → Dashboard shows US region (primaryRegion)
2. Update product description: "Men's Silk Kurta" → $99.99
3. Upload new product images

Afternoon (2 PM Pacific):
1. Switch region to India
2. Update same product: "पुरुषों की सिल्क कुर्ता" → ₹8,299
3. Adjust description for Indian market

Evening (6 PM Pacific):
1. Switch region to EU
2. Update same product for European market → €89.99
3. Add VAT-inclusive pricing note
```

---

### Example 3: European Logistics Coordinator (Klaus)

**Setup:**
```javascript
{
  name: "Klaus Schmidt",
  email: "klaus.shipping@vasudha.eu",
  department: "SHIPPING",
  regionAccess: "SINGLE",
  allowedRegions: ["eu"],
  primaryRegion: "eu",
  permissions: [
    "shipping.*",      // All shipping permissions
    "orders.view",
    "orders.update_status"
  ]
}
```

**What Klaus Can Do:**
✅ Manage shipping for EU orders  
✅ Update tracking numbers  
✅ View orders (read-only)  
✅ Update order status to "SHIPPED"  

**Dashboard View:**
```
📦 EU Shipping Dashboard
─────────────────────────
📍 Warehouses:
  • London Warehouse
  • Berlin Warehouse
  • Paris Warehouse

📊 Today's Stats:
  • Pending Shipments: 45
  • In Transit: 120
  • Delivered: 89

🚚 Recent Orders:
  #EU-12345 → Berlin → €89.99 → Ready to ship
  #EU-12346 → Paris → €129.99 → In transit
  #EU-12347 → London → €45.00 → Delivered
```

---

### Example 4: Finance Director (Maria) - GLOBAL

**Setup:**
```javascript
{
  name: "Maria Garcia",
  email: "maria.finance@vasudha.com",
  department: "FINANCE",
  regionAccess: "GLOBAL",
  allowedRegions: ["india", "us", "eu"],
  primaryRegion: "us",
  permissions: [
    "analytics.*",     // All analytics
    "orders.view",
    "refunds.*",       // All refund permissions
    "admin.view_users"
  ]
}
```

**What Maria Sees - Global Financial Dashboard:**

```
💰 Vasudha Financial Overview (Last 30 Days)
═══════════════════════════════════════════════

📊 Revenue by Region:
┌─────────────┬──────────────┬───────────────┐
│ Region      │ Native       │ USD Equiv.    │
├─────────────┼──────────────┼───────────────┤
│ 🇮🇳 India   │ ₹10,45,000   │ $12,540       │
│ 🇺🇸 US      │ $18,500      │ $18,500       │
│ 🇪🇺 EU      │ €9,800       │ $10,486       │
├─────────────┼──────────────┼───────────────┤
│ Total       │ -            │ $41,526       │
└─────────────┴──────────────┴───────────────┘

📈 Growth:
  • India: +15% ↑
  • US: +8% ↑
  • EU: +12% ↑

💳 Pending Refunds (All Regions):
  • India: ₹12,500 (5 orders)
  • US: $450 (2 orders)
  • EU: €380 (3 orders)

[Approve Refunds] [Export Report] [View Tax Reports]
```

**Maria's Actions:**
```javascript
// Approve a refund in India
POST /api/admin/refunds/approve
Body: { refundId: "ref_india_123", region: "india" }
→ Connects to India DB
→ Marks refund as approved
→ Triggers payment to customer's Indian bank account

// Approve a refund in US
POST /api/admin/refunds/approve  
Body: { refundId: "ref_us_456", region: "us" }
→ Connects to US DB
→ Marks refund as approved
→ Triggers Stripe refund to customer's card
```

---

## 🔄 Region Switching in Admin Dashboard

### For SINGLE Region Admin (No Switcher)
```
┌────────────────────────────────┐
│ Vasudha Admin Dashboard        │
├────────────────────────────────┤
│ 🇮🇳 India Region               │  ← Fixed, cannot change
│                                │
│ Orders | Products | Analytics  │
└────────────────────────────────┘
```

### For REGIONAL Admin (Dropdown Switcher)
```
┌────────────────────────────────┐
│ Vasudha Admin Dashboard        │
├────────────────────────────────┤
│ Region: [US ▼]                 │  ← Dropdown
│   • United States (Current)    │
│   • Europe                     │
│                                │
│ Orders | Products | Analytics  │
└────────────────────────────────┘
```

### For GLOBAL Admin (Full Switcher + Aggregated View)
```
┌────────────────────────────────┐
│ Vasudha Admin Dashboard        │
├────────────────────────────────┤
│ Region: [🌍 All Regions ▼]     │  ← Shows all
│   • 🌍 All Regions (Current)   │
│   • 🇮🇳 India                  │
│   • 🇺🇸 United States          │
│   • 🇪🇺 Europe                 │
│                                │
│ Orders | Products | Analytics  │
└────────────────────────────────┘

When "All Regions" selected:
  → Shows combined data
  → Charts with region breakdown
  → Can drill down into specific region
```

---

## 🛡️ Security Checks

### Every API Request Goes Through This:

```typescript
// 1. Extract JWT token
const token = request.headers.get('authorization')?.replace('Bearer ', '')

// 2. Verify token signature
const decoded = jwt.verify(token, JWT_SECRET)

// 3. Extract admin info
const admin = {
  id: decoded.id,
  regionAccess: decoded.regionAccess,    // "SINGLE"
  allowedRegions: decoded.allowedRegions, // ["india"]
  permissions: decoded.permissions
}

// 4. Get requested region
const requestedRegion = getRegionFromApiRequest(request) // "us"

// 5. Check region access
if (admin.regionAccess === 'GLOBAL') {
  ✅ ALLOW
} else if (admin.allowedRegions.includes(requestedRegion)) {
  ✅ ALLOW
} else {
  ❌ DENY → 403 Forbidden
}

// 6. Check permission
if (hasPermission(admin.permissions, requiredPermission)) {
  ✅ ALLOW
} else {
  ❌ DENY → 403 Forbidden
}

// 7. Connect to correct database
const prisma = getPrismaClient(requestedRegion)

// 8. Execute query
const data = await prisma.product.findMany()
```

---

## 📋 Quick Migration Checklist

### Database Schema Update
```bash
# 1. Add region fields to Admin model
npx prisma migrate dev --name add_admin_region_access

# 2. Update existing admins (set defaults)
npx prisma db seed
```

### Code Updates
```bash
# 3. Update JWT token generation (add region fields)
# 4. Update admin verification (check region access)
# 5. Update API routes (use region-aware database)
# 6. Add region switcher to admin dashboard
```

### Testing
```bash
# 7. Test single region admin (should fail cross-region)
# 8. Test global admin (should access all regions)
# 9. Test permission + region combination
# 10. Verify audit logs
```

---

## 🚀 Quick Start Commands

### Create Single Region Admin (Default)
```bash
npx prisma studio
# Create Admin record:
# - regionAccess: SINGLE
# - allowedRegions: ["india"]
# - primaryRegion: "india"
```

### Upgrade Admin to Global Access
```sql
UPDATE "Admin"
SET "regionAccess" = 'GLOBAL',
    "allowedRegions" = ARRAY['india', 'us', 'eu']::text[]
WHERE email = 'admin@vasudha.com';
```

### Grant Regional Access (US + EU only)
```sql
UPDATE "Admin"
SET "regionAccess" = 'REGIONAL',
    "allowedRegions" = ARRAY['us', 'eu']::text[],
    "primaryRegion" = 'us'
WHERE email = 'manager@vasudha.com';
```

---

## ✅ Summary

| Feature | Status |
|---------|--------|
| Three access levels (Global/Regional/Single) | ✅ Implemented |
| JWT token includes region access | ✅ Implemented |
| Automatic region validation | ✅ Implemented |
| Database isolation per region | ✅ Implemented |
| Admin dashboard region switcher | 🔄 Ready to implement |
| Audit logging | 🔄 Recommended |

**Result:** Admins can only access regions they're authorized for, with granular permission control per region.
