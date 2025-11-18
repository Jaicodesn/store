# Multi-Region Setup - Quick Start

## For Development (Single Database)

**1. Update `.env` file:**
```env
# Use same database for all regions initially
DATABASE_URL_INDIA="your_neon_database_url"
DATABASE_URL_US="your_neon_database_url"
DATABASE_URL_EU="your_neon_database_url"
DATABASE_URL="your_neon_database_url"

JWT_SECRET="your_jwt_secret"
```

**2. Run migrations:**
```bash
npx prisma migrate deploy
```

**3. Seed database:**
```bash
npx tsx prisma/seed.ts
```

**4. Start development server:**
```bash
npm run dev
```

**5. Test region detection:**
- Open `http://localhost:3000`
- Check browser cookie: `vasudha_region` should be set to `india`
- To test other regions, manually set cookie or use VPN

**That's it!** The app will work with all regions using the same database. Prices will still be in INR, but all the infrastructure is ready.

---

## For Production (Separate Databases)

**1. Create 3 databases on Neon:**
- `vasudha_india` (recommended: US East region)
- `vasudha_us` (recommended: US West region)  
- `vasudha_eu` (recommended: Europe region)

**2. Update `.env` with separate URLs:**
```env
DATABASE_URL_INDIA="postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/vasudha_india?sslmode=require"
DATABASE_URL_US="postgresql://user:pass@ep-yyy.us-west-2.aws.neon.tech/vasudha_us?sslmode=require"
DATABASE_URL_EU="postgresql://user:pass@ep-zzz.eu-central-1.aws.neon.tech/vasudha_eu?sslmode=require"
DATABASE_URL="${DATABASE_URL_INDIA}"

JWT_SECRET="your_production_jwt_secret"
```

**3. Run migrations on each database:**
```bash
# India
DATABASE_URL=$DATABASE_URL_INDIA npx prisma migrate deploy

# US
DATABASE_URL=$DATABASE_URL_US npx prisma migrate deploy

# EU
DATABASE_URL=$DATABASE_URL_EU npx prisma migrate deploy
```

**4. Seed each database with region-specific pricing:**

Create `prisma/seed-us.ts`:
```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create products with USD prices
  await prisma.product.createMany({
    data: [
      {
        name: "Men's Silk Kurta",
        price: 99.99, // USD
        description: "Premium silk kurta",
        category: "MEN",
        subCategory: "Kurtas",
        // ... other fields
      },
      // ... more products
    ]
  })
}

main()
```

Create `prisma/seed-eu.ts` (similar, with EUR prices)

Then run:
```bash
# Seed India (INR prices)
DATABASE_URL=$DATABASE_URL_INDIA npx tsx prisma/seed.ts

# Seed US (USD prices)
DATABASE_URL=$DATABASE_URL_US npx tsx prisma/seed-us.ts

# Seed EU (EUR prices)
DATABASE_URL=$DATABASE_URL_EU npx tsx prisma/seed-eu.ts
```

**5. Deploy to Vercel:**
```bash
vercel --prod
```

Make sure to add environment variables in Vercel dashboard:
- `DATABASE_URL_INDIA`
- `DATABASE_URL_US`
- `DATABASE_URL_EU`
- `JWT_SECRET`

**6. Test:**
- Visit your site from different countries or use VPN
- Check that prices display in correct currency
- Verify region cookie is set correctly
- Test checkout flow in each region

---

## Quick Testing Without VPN

**Method 1: Browser DevTools**
```javascript
// Open browser console
document.cookie = "vasudha_region=us; path=/; max-age=31536000"
location.reload()

// Or for EU
document.cookie = "vasudha_region=eu; path=/; max-age=31536000"
location.reload()
```

**Method 2: Region Switcher Component** (Optional)

Add to your Header component:
```tsx
'use client'
import { useRegion } from '@/components/RegionProvider'

export function RegionSwitcher() {
  const { region, setRegion } = useRegion()
  
  return (
    <select 
      value={region} 
      onChange={(e) => {
        setRegion(e.target.value as RegionCode)
        window.location.reload()
      }}
      className="border rounded px-2 py-1"
    >
      <option value="india">🇮🇳 India (₹)</option>
      <option value="us">🇺🇸 US ($)</option>
      <option value="eu">🇪🇺 Europe (€)</option>
    </select>
  )
}
```

---

## Verification Checklist

After setup, verify:

- [ ] Region detection works (check cookie)
- [ ] Products load from correct database
- [ ] Prices display in correct currency (₹, $, €)
- [ ] Tax calculation works for each region
- [ ] Shipping calculation uses correct warehouses
- [ ] Checkout completes successfully
- [ ] Admin can access all regions
- [ ] Free shipping threshold respects region

---

## Common Issues

**Issue**: "Database URL not configured for region"
- **Fix**: Check `.env` has `DATABASE_URL_INDIA`, `DATABASE_URL_US`, `DATABASE_URL_EU`

**Issue**: Products not showing for US/EU
- **Fix**: Seed those databases with products

**Issue**: Prices in wrong currency
- **Fix**: Check region detection in middleware, verify cookie is set

**Issue**: Middleware not detecting region
- **Fix**: Ensure middleware.ts has region detection code, check Vercel deployment

---

## Gradual Rollout Strategy

Don't need to launch all regions at once!

**Phase 1: India Only (Week 1)**
```env
# All regions use India database
DATABASE_URL_INDIA="postgresql://...india..."
DATABASE_URL_US="postgresql://...india..."  # Same as India
DATABASE_URL_EU="postgresql://...india..."  # Same as India
```

**Phase 2: Add US (Week 4)**
```env
DATABASE_URL_INDIA="postgresql://...india..."
DATABASE_URL_US="postgresql://...us..."     # Separate US database
DATABASE_URL_EU="postgresql://...india..."  # EU still uses India
```

**Phase 3: Add EU (Week 8)**
```env
DATABASE_URL_INDIA="postgresql://...india..."
DATABASE_URL_US="postgresql://...us..."
DATABASE_URL_EU="postgresql://...eu..."     # Separate EU database
```

This way you can:
- Launch quickly with India
- Test US market before committing to separate DB
- Scale gradually as demand grows

---

## Next Steps

1. Complete development setup
2. Test all 3 regions locally
3. Create region-specific product catalogs
4. Set up production databases
5. Deploy to Vercel
6. Monitor performance per region
7. Scale as needed

For detailed information, see: `docs/MULTI_REGION_ARCHITECTURE.md`
