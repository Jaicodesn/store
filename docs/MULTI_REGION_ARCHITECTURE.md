# Multi-Region Architecture

## Overview

Vasudhā supports global operations with region-specific databases, pricing, tax systems, and shipping calculations. This architecture enables:

- **Native Pricing**: No currency conversion - prices set directly in local currency (₹, $, €)
- **Data Compliance**: Region-specific databases for GDPR and data residency requirements
- **Tax Compliance**: GST (India), Sales Tax (US), VAT (EU) automatically calculated
- **Optimized Shipping**: Distance-based calculation from nearest regional warehouse
- **Better Performance**: Users connect to geographically closer databases

## Supported Regions

| Region | Code | Currency | Tax System | Warehouses | Countries Covered |
|--------|------|----------|------------|------------|-------------------|
| India | `india` | INR (₹) | GST (12%/18%) | Mumbai, Delhi, Bangalore | IN |
| United States | `us` | USD ($) | Sales Tax (varies) | NY, LA, Chicago | US, CA |
| Europe | `eu` | EUR (€) | VAT (varies) | London, Berlin, Paris | GB, DE, FR, ES, IT, + 13 more |

## Architecture Components

### 1. Region Configuration (`lib/regions.ts`)

Central configuration for all region-specific settings:

```typescript
import { getRegion, RegionCode, formatPrice } from '@/lib/regions'

// Get configuration for a region
const indiaConfig = getRegion('india')
console.log(indiaConfig.currency) // 'INR'
console.log(indiaConfig.freeShippingThreshold) // 500

// Format price for region
formatPrice(1000, 'india')  // '₹1,000'
formatPrice(99.99, 'us')    // '$99.99'
formatPrice(89.99, 'eu')    // '€89.99'
```

### 2. Multi-Database System (`lib/prisma.ts`)

Separate Prisma client for each region:

```typescript
import { getPrismaClient } from '@/lib/prisma'

// Get region-specific database connection
const prisma = getPrismaClient('india')
const products = await prisma.product.findMany()

// Each region has its own data
const usProducts = await getPrismaClient('us').product.findMany()
const euProducts = await getPrismaClient('eu').product.findMany()
```

**Environment Variables Required:**
```env
DATABASE_URL_INDIA="postgresql://...vasudha_india..."
DATABASE_URL_US="postgresql://...vasudha_us..."
DATABASE_URL_EU="postgresql://...vasudha_eu..."
```

### 3. Region Detection (`middleware.ts`)

Automatically detects user region and sets cookie:

**Detection Priority:**
1. User preference cookie (if they manually switched)
2. Geo-location from Vercel/Cloudflare (country code)
3. Accept-Language header
4. Default to India

**How it works:**
- User from US → Detected as `us` region → Cookie set → Routed to US database
- User from Germany → Detected as `eu` region → Cookie set → Routed to EU database
- User from India → Detected as `india` region → Cookie set → Routed to India database

### 4. React Context Hook (`components/RegionProvider.tsx`)

Access region anywhere in your React components:

```tsx
import { useRegion } from '@/components/RegionProvider'

export default function ProductCard({ price }) {
  const { region, formatPrice, currency } = useRegion()
  
  return (
    <div>
      <p>Price: {formatPrice(price)}</p>
      <p>Currency: {currency}</p> {/* INR, USD, or EUR */}
    </div>
  )
}
```

### 5. Tax Calculation (`lib/tax.ts`)

Region-aware tax calculation:

```typescript
import { calculateTax } from '@/lib/tax'

// India - GST (12% for <₹1000, 18% otherwise)
const indiaTax = calculateTax({
  region: 'india',
  subtotal: 5000,
  state: 'Maharashtra',
  averageItemPrice: 1200
})
// Returns: { cgst: 450, sgst: 450, totalTax: 900, taxRate: 0.18 }

// US - Sales Tax (varies by state)
const usTax = calculateTax({
  region: 'us',
  subtotal: 100,
  state: 'CA', // California
})
// Returns: { salesTax: 7.25, totalTax: 7.25, taxRate: 0.0725 }

// EU - VAT (varies by country)
const euTax = calculateTax({
  region: 'eu',
  subtotal: 100,
  state: 'DE', // Germany
})
// Returns: { vat: 19, totalTax: 19, taxRate: 0.19 }
```

### 6. Shipping Calculation (`lib/shipping.ts`)

Distance-based shipping from nearest warehouse:

```typescript
import { calculateShipping } from '@/lib/shipping'

// Automatically uses region-specific warehouses
const shipping = await calculateShipping(
  'us', // region
  {
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    country: 'US'
  },
  50, // order subtotal
  'standard' // or 'express'
)

// Returns:
// {
//   cost: 8.50,
//   estimatedDays: 3,
//   distance: 350, // miles from LA warehouse
//   nearestWarehouse: { name: 'Los Angeles Warehouse', ... },
//   isFreeShipping: false,
//   region: 'us',
//   currencySymbol: '$'
// }
```

### 7. Checkout Integration (`lib/checkout.ts`)

Complete checkout calculation with tax + shipping:

```typescript
import { calculateCheckoutTotals } from '@/lib/checkout'

const totals = await calculateCheckoutTotals(
  'india', // region
  cart, // CartItem[]
  {
    city: 'Mumbai',
    state: 'Maharashtra',
    zipCode: '400001',
    country: 'IN'
  },
  'standard' // shipping method
)

// Returns:
// {
//   subtotal: 5000,
//   shipping: 35, // distance-based
//   tax: 900, // GST
//   total: 5935,
//   taxBreakdown: { cgst: 450, sgst: 450, ... },
//   shippingDetails: { ... },
//   formattedSubtotal: '₹5,000',
//   formattedTotal: '₹5,935'
// }
```

## API Route Integration

All API routes automatically use region-specific database:

```typescript
// app/api/products/route.ts
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'

export async function GET(req: NextRequest) {
  // Middleware sets region header based on user's geo-location
  const region = getRegionFromApiRequest(req)
  const prisma = getPrismaClient(region)
  
  // This query runs on the region-specific database
  const products = await prisma.product.findMany()
  
  return NextResponse.json(products)
}
```

## Database Setup

### Initial Setup (Single Database)

For development or initial launch, use one database for all regions:

```env
DATABASE_URL_INDIA="postgresql://...neon.tech/neondb..."
DATABASE_URL_US="postgresql://...neon.tech/neondb..."
DATABASE_URL_EU="postgresql://...neon.tech/neondb..."
```

All pointing to the same database. Region logic works, but data is shared.

### Production Setup (Separate Databases)

When ready to scale, create separate databases:

**1. Create databases:**
```sql
-- On your PostgreSQL server
CREATE DATABASE vasudha_india;
CREATE DATABASE vasudha_us;
CREATE DATABASE vasudha_eu;
```

**2. Run migrations on each database:**
```bash
# India
DATABASE_URL="postgresql://...vasudha_india..." npx prisma migrate deploy

# US
DATABASE_URL="postgresql://...vasudha_us..." npx prisma migrate deploy

# EU
DATABASE_URL="postgresql://...vasudha_eu..." npx prisma migrate deploy
```

**3. Seed each database with region-specific products:**
```bash
# Seed India products (prices in INR)
DATABASE_URL="postgresql://...vasudha_india..." npx tsx prisma/seed.ts

# Seed US products (prices in USD)
DATABASE_URL="postgresql://...vasudha_us..." npx tsx prisma/seed-us.ts

# Seed EU products (prices in EUR)
DATABASE_URL="postgresql://...vasudha_eu..." npx tsx prisma/seed-eu.ts
```

## Product Pricing Strategy

**DO NOT use currency conversion!** Set native prices per region:

```typescript
// India Database (vasudha_india)
Product {
  name: "Silk Kurta",
  price: 8299, // ₹8,299 (set considering Indian market)
  currency: "INR"
}

// US Database (vasudha_us)
Product {
  name: "Silk Kurta",
  price: 99.99, // $99.99 (not just ₹8299 ÷ 83)
  currency: "USD"
}
// Why $99.99? Psychology pricing, shipping costs, import duties included

// EU Database (vasudha_eu)
Product {
  name: "Silk Kurta",
  price: 89.99, // €89.99
  currency: "EUR"
}
```

**Pricing Considerations:**
- **Local Competition**: Price based on local market, not just exchange rate
- **Psychology**: $99.99 works better than $100.13
- **Shipping Costs**: US/EU have higher shipping costs built into price
- **Import Duties**: Already included in US/EU prices
- **Purchasing Power**: Adjust for local purchasing power

## Region Switching (Optional)

Allow users to manually switch regions:

```tsx
'use client'
import { useRegion } from '@/components/RegionProvider'
import { setRegionInBrowser } from '@/lib/regionContext'

export default function RegionSwitcher() {
  const { region, setRegion } = useRegion()
  
  const handleSwitch = (newRegion: RegionCode) => {
    setRegion(newRegion)
    setRegionInBrowser(newRegion)
    window.location.reload() // Reload to fetch region-specific products
  }
  
  return (
    <select value={region} onChange={(e) => handleSwitch(e.target.value)}>
      <option value="india">🇮🇳 India (₹)</option>
      <option value="us">🇺🇸 United States ($)</option>
      <option value="eu">🇪🇺 Europe (€)</option>
    </select>
  )
}
```

## Admin Dashboard (Managing Multiple Regions)

Admins can manage products across all regions:

```tsx
'use client'
import { useState } from 'react'
import { RegionCode } from '@/lib/regions'

export default function AdminProductManager() {
  const [selectedRegion, setSelectedRegion] = useState<RegionCode>('india')
  
  // Fetch products for selected region
  const { data: products } = useSWR(
    `/api/admin/products?region=${selectedRegion}`,
    fetcher
  )
  
  return (
    <div>
      <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)}>
        <option value="india">India Products</option>
        <option value="us">US Products</option>
        <option value="eu">EU Products</option>
      </select>
      
      {/* Product list and editor */}
    </div>
  )
}
```

## Performance Considerations

### Database Latency

- **India users** → `vasudha_india` on Neon US East → ~150ms
- **US users** → `vasudha_us` on Neon US West → ~20ms ✨
- **EU users** → `vasudha_eu` on Neon Europe → ~30ms ✨

**Result**: 5-7x faster queries for US/EU users!

### Caching Strategy

```typescript
// Cache products per region
import { unstable_cache } from 'next/cache'

export const getCachedProducts = unstable_cache(
  async (region: RegionCode) => {
    const prisma = getPrismaClient(region)
    return await prisma.product.findMany()
  },
  ['products'],
  {
    tags: ['products'],
    revalidate: 3600, // 1 hour
  }
)
```

## Data Compliance

### GDPR (EU)

✅ **Compliant**: EU customer data stored in EU database
- Right to erasure: Delete from `vasudha_eu` only
- Data portability: Export from `vasudha_eu`
- Data processing: All in EU region

### Data Residency

- 🇮🇳 India data → India/Asia database
- 🇺🇸 US data → US database
- 🇪🇺 EU data → EU database

## Migration Guide

### From Single to Multi-Database

**Step 1: Backup current database**
```bash
pg_dump your_current_db > backup.sql
```

**Step 2: Create region databases**
```sql
CREATE DATABASE vasudha_india;
CREATE DATABASE vasudha_us;
CREATE DATABASE vasudha_eu;
```

**Step 3: Restore data to India database**
```bash
psql vasudha_india < backup.sql
```

**Step 4: Sync products to US/EU with new prices**
```typescript
// Script to copy products and update prices
const indiaProducts = await prismaIndia.product.findMany()

for (const product of indiaProducts) {
  // Create in US database with USD price
  await prismaUS.product.create({
    data: {
      ...product,
      price: convertPrice(product.price, 'INR', 'USD'), // Custom function
      id: undefined, // New ID
    }
  })
  
  // Create in EU database with EUR price
  await prismaEU.product.create({
    data: {
      ...product,
      price: convertPrice(product.price, 'INR', 'EUR'),
      id: undefined,
    }
  })
}
```

**Step 5: Update environment variables**
```env
DATABASE_URL_INDIA="postgresql://...vasudha_india..."
DATABASE_URL_US="postgresql://...vasudha_us..."
DATABASE_URL_EU="postgresql://...vasudha_eu..."
```

**Step 6: Deploy and test**

## Troubleshooting

### Products not showing for US/EU users

**Check**: Are US/EU databases seeded?
```bash
DATABASE_URL="postgresql://...vasudha_us..." npx prisma db seed
```

### Wrong currency displayed

**Check**: Region detection in middleware
```typescript
// middleware.ts
const region = detectRegion(request)
console.log('Detected region:', region) // Should log 'us', 'india', or 'eu'
```

### Tax calculation incorrect

**Check**: State/country code format
- US: 2-letter state code (`CA`, `NY`, `TX`)
- EU: 2-letter country code (`DE`, `FR`, `GB`)
- India: Full state name (`Maharashtra`, `Delhi`)

### Database connection errors

**Check**: Environment variables set correctly
```typescript
import { getDatabaseInfo } from '@/lib/prisma'

console.log(getDatabaseInfo('india'))
// { region: 'india', hasUrl: true, isConnected: true }
```

## Cost Analysis

### Database Costs (Neon)

**Single Database:**
- 1 database: $20/month (Pro plan)
- **Total: $20/month**

**Multi-Database:**
- 3 databases: $20/month × 3 = $60/month
- But: Can use Free tier initially ($0) until you hit limits
- **Total: $0-$60/month depending on usage**

**Recommendation**: Start with single database ($20/month), split when you reach:
- 1000+ daily active users per region
- 100+ orders per day
- Need for data compliance

### Infrastructure Savings

**Benefits of multi-region:**
- ⚡ 5-7x faster queries for US/EU users
- 🌍 Better SEO (faster page loads)
- 📉 Lower CDN costs (region-specific assets)
- ✅ GDPR compliance (no extra compliance tools needed)

**ROI**: Extra $40/month database cost < potential revenue from 7x faster global site

## Best Practices

1. **Start Simple**: Use one database initially, split later
2. **Price Manually**: Don't auto-convert prices, set them per region
3. **Test Thoroughly**: Test checkout flow in all 3 regions
4. **Monitor Performance**: Track database latency per region
5. **Cache Aggressively**: Use Next.js cache for product listings
6. **Update Regularly**: Keep exchange rates in mind when updating prices
7. **Compliance First**: Ensure data residency rules are followed

## Future Enhancements

### Add New Region (e.g., Australia)

1. Add to `lib/regions.ts`:
```typescript
australia: {
  code: 'australia',
  currency: 'AUD',
  currencySymbol: 'A$',
  taxSystem: 'GST', // 10% GST
  warehouses: [{ name: 'Sydney Warehouse', ... }],
  freeShippingThreshold: 100,
  countries: ['AU', 'NZ'],
  // ...
}
```

2. Create database: `vasudha_australia`
3. Add environment variable: `DATABASE_URL_AUSTRALIA`
4. Seed products with AUD prices
5. Deploy!

### Multi-Language Support

Combine with i18n for localized content:
- India: Hindi, Tamil, Telugu
- US: English, Spanish
- EU: English, German, French, Spanish, Italian

```typescript
// Use both region and locale
const region = useRegion() // 'eu'
const locale = useLocale() // 'de-DE'

// Product name in German, price in EUR
<h1>{product.name[locale]}</h1>
<p>{formatPrice(product.price, region)}</p>
```

## Support

For questions or issues:
1. Check this documentation
2. Review code examples in `/lib` folder
3. Check API route implementations in `/app/api`
4. Contact development team

---

**Last Updated**: November 18, 2025
**Version**: 1.0.0
