# Distance-Based Shipping System

## Overview

The shipping cost is now calculated dynamically based on:
1. **Distance** from nearest warehouse to customer location
2. **Order total** (free shipping above ₹500)
3. **Shipping method** (standard or express)

## How It Works

```mermaid
flowchart TD
    Start([Customer Enters Address]) --> Extract[Extract:<br/>City, State, ZIP Code]
    Extract --> GetCoords[Get Customer Coordinates]
    
    GetCoords --> KnownCity{City in<br/>Database?}
    KnownCity -->|Yes| UseCity[Use City Coordinates]
    KnownCity -->|No| CheckZip{ZIP Code<br/>Pattern?}
    
    CheckZip -->|Yes| UseZip[Derive State from ZIP<br/>Use State Center]
    CheckZip -->|No| UseState[Use State Center Coordinates]
    
    UseCity --> FindWarehouse[Find Nearest Warehouse]
    UseZip --> FindWarehouse
    UseState --> FindWarehouse
    
    FindWarehouse --> CalcDist[Calculate Distance<br/>Haversine Formula]
    CalcDist --> Warehouse1{Mumbai<br/>Warehouse?}
    Warehouse1 -->|Yes| Dist1[Distance: X km]
    Warehouse1 -->|No| Warehouse2{Delhi<br/>Warehouse?}
    Warehouse2 -->|Yes| Dist2[Distance: Y km]
    Warehouse2 -->|No| Warehouse3[Bangalore<br/>Warehouse]
    Warehouse3 --> Dist3[Distance: Z km]
    
    Dist1 --> SelectNearest[Select Nearest]
    Dist2 --> SelectNearest
    Dist3 --> SelectNearest
    
    SelectNearest --> DetermineZone{Distance<br/>Zone?}
    DetermineZone -->|< 100 km| LocalZone[Local Zone<br/>₹30 base + ₹0.5/km]
    DetermineZone -->|100-500 km| RegionalZone[Regional Zone<br/>₹30 base + ₹1.0/km]
    DetermineZone -->|> 500 km| NationalZone[National Zone<br/>₹30 base + ₹1.5/km]
    
    LocalZone --> CalcCost[Calculate Shipping Cost]
    RegionalZone --> CalcCost
    NationalZone --> CalcCost
    
    CalcCost --> CheckTotal{Order Total<br/>≥ ₹500?}
    CheckTotal -->|Yes| FreeSh[Shipping: ₹0<br/>FREE SHIPPING!]
    CheckTotal -->|No| PaidSh[Shipping: ₹X]
    
    FreeSh --> MethodChoice{Shipping<br/>Method?}
    PaidSh --> MethodChoice
    
    MethodChoice -->|Standard| Standard[Standard Shipping<br/>Normal Cost]
    MethodChoice -->|Express| Express[Express Shipping<br/>Cost × 2.0]
    
    Standard --> EstDays1[Estimate Delivery:<br/>Local: 1-2 days<br/>Regional: 2-4 days<br/>National: 4-7 days]
    Express --> EstDays2[Estimate Delivery:<br/>50% Faster]
    
    EstDays1 --> ShowSummary[Display Shipping Summary]
    EstDays2 --> ShowSummary
    
    ShowSummary --> FinalCalc[Calculate Final Total:<br/>Subtotal + Shipping + Tax]
    FinalCalc --> End([Show Order Summary])
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style FreeSh fill:#d4edda
    style CalcDist fill:#fff3cd
    style SelectNearest fill:#d1ecf1
```

## Warehouse Locations

| Warehouse | City | State | Coverage |
|-----------|------|-------|----------|
| **Main Hub** | Mumbai | Maharashtra | Western India |
| **North Hub** | Delhi | Delhi | Northern India |
| **South Hub** | Bangalore | Karnataka | Southern India |

System automatically selects **nearest warehouse** to minimize shipping cost and delivery time.

## Shipping Zones & Rates

### Zone Classification

| Zone | Distance | Rate | Base Cost |
|------|----------|------|-----------|
| **Local** | < 100 km | ₹0.50/km | ₹30 |
| **Regional** | 100-500 km | ₹1.00/km | ₹30 |
| **National** | > 500 km | ₹1.50/km | ₹30 |

### Calculation Formula

```
Shipping Cost = Base Cost + (Distance × Rate per km)

Local:    ₹30 + (distance × ₹0.50)
Regional: ₹30 + (distance × ₹1.00)
National: ₹30 + (distance × ₹1.50)
```

### Free Shipping

- **Threshold**: ₹500
- **Applies to**: All zones
- **Condition**: Order total ≥ ₹500

## Shipping Methods

### Standard Shipping

- **Cost**: Normal rate
- **Delivery**:
  - Local: 1-2 days
  - Regional: 2-4 days
  - National: 4-7 days

### Express Shipping

- **Cost**: 2× standard rate
- **Delivery**: 50% faster
  - Local: 1 day
  - Regional: 1-2 days
  - National: 2-4 days

## Examples

### Example 1: Local Delivery (Mumbai to Pune)

```
Customer: Pune, Maharashtra (PIN: 411001)
Nearest Warehouse: Mumbai (19.0760°N, 72.8777°E)

Step 1: Calculate Distance
- Pune coordinates: 18.5204°N, 73.8567°E
- Distance: ~118 km

Step 2: Determine Zone
- 118 km → Regional Zone (100-500 km)

Step 3: Calculate Shipping
- Base: ₹30
- Distance cost: 118 km × ₹1.00/km = ₹118
- Total: ₹30 + ₹118 = ₹148

Step 4: Check Free Shipping
- Order total: ₹800
- ₹800 ≥ ₹500 → FREE SHIPPING ✓
- Final shipping: ₹0

Step 5: Delivery Estimate
- Regional zone: 2-4 days
- Estimated: 3 days
```

**Result:**
```
Subtotal:      ₹800
Shipping:      ₹0 (FREE!)
Tax (12% GST): ₹96
────────────────────
Total:         ₹896
Delivery:      3 days
```

### Example 2: Regional Delivery (Mumbai to Bangalore)

```
Customer: Bangalore, Karnataka (PIN: 560001)
Nearest Warehouse: Mumbai (19.0760°N, 72.8777°E)

Step 1: Calculate Distance
- Bangalore coordinates: 12.9716°N, 77.5946°E
- Distance: ~841 km

Step 2: Determine Zone
- 841 km → National Zone (> 500 km)

Step 3: Calculate Shipping
- Base: ₹30
- Distance cost: 841 km × ₹1.50/km = ₹1261.50
- Total: ₹30 + ₹1262 = ₹1292

But wait - Bangalore has own warehouse!
- Recalculate from Bangalore warehouse
- Distance: 0 km (local pickup)
- Shipping: ₹30 (minimum)

Step 4: Check Free Shipping
- Order total: ₹350
- ₹350 < ₹500 → Paid shipping
- Final shipping: ₹30

Step 5: Delivery Estimate
- Local zone: 1-2 days
- Estimated: 1 day
```

**Result:**
```
Subtotal:      ₹350
Shipping:      ₹30
Tax (12% GST): ₹42
────────────────────
Total:         ₹422
Delivery:      1-2 days
From:          Bangalore Warehouse
```

### Example 3: Express Shipping (Delhi to Jaipur)

```
Customer: Jaipur, Rajasthan (PIN: 302001)
Nearest Warehouse: Delhi (28.7041°N, 77.1025°E)
Method: Express

Step 1: Calculate Distance
- Jaipur coordinates: 26.9124°N, 75.7873°E
- Distance: ~261 km

Step 2: Determine Zone
- 261 km → Regional Zone (100-500 km)

Step 3: Calculate Standard Shipping
- Base: ₹30
- Distance cost: 261 km × ₹1.00/km = ₹261
- Standard total: ₹30 + ₹261 = ₹291

Step 4: Apply Express Multiplier
- Express: ₹291 × 2.0 = ₹582

Step 5: Check Free Shipping
- Order total: ₹450
- ₹450 < ₹500 → Paid shipping
- Final shipping: ₹582

Step 6: Delivery Estimate
- Regional zone standard: 2-4 days
- Express (50% faster): 1-2 days
```

**Result:**
```
Subtotal:         ₹450
Shipping:         ₹582 (Express)
Tax (12% GST):    ₹54
────────────────────────
Total:            ₹1086
Delivery:         1-2 days (Express)
From:             Delhi Warehouse
```

## Implementation

### 1. Cart Page (Before Address)

```typescript
import { getCart } from '@/lib/cart'

const cart = getCart()
const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

// Display:
// Subtotal: ₹{subtotal}
// (Shipping & taxes calculated at checkout)
```

### 2. Checkout Page (After Address)

```typescript
import { calculateCheckoutTotals } from '@/lib/checkout'
import { getCart } from '@/lib/cart'

const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')

const handleAddressSubmit = async (address: CheckoutAddress) => {
  const cart = getCart()
  const totals = await calculateCheckoutTotals(cart, address, shippingMethod)
  
  console.log('Shipping Details:', totals.shippingDetails)
  // {
  //   cost: 148,
  //   estimatedDays: 3,
  //   distance: 118,
  //   nearestWarehouse: { name: 'Mumbai', ... },
  //   method: 'standard',
  //   isFreeShipping: false
  // }
}
```

### 3. Display Shipping Options

```typescript
// Show shipping method choice
<div>
  <label>
    <input 
      type="radio" 
      value="standard" 
      checked={method === 'standard'}
      onChange={() => setMethod('standard')}
    />
    Standard Shipping (₹{standardCost})
    <span>{standardDays} days</span>
  </label>
  
  <label>
    <input 
      type="radio" 
      value="express" 
      checked={method === 'express'}
      onChange={() => setMethod('express')}
    />
    Express Shipping (₹{expressCost})
    <span>{expressDays} days</span>
  </label>
</div>
```

### 4. API Route (Order Creation)

```typescript
// app/api/orders/route.ts
import { calculateCheckoutTotals } from '@/lib/checkout'

export async function POST(request: Request) {
  const { cartItems, shippingAddress, shippingMethod } = await request.json()
  
  // Recalculate on server (prevents tampering)
  const totals = await calculateCheckoutTotals(cartItems, shippingAddress, shippingMethod)
  
  const order = await prisma.order.create({
    data: {
      customerId: userId,
      subtotal: totals.subtotal,
      tax: totals.tax,
      shipping: totals.shipping,
      total: totals.total,
      shippingAddress,
      shippingMethod,
      // Store shipping details for reference
      notes: JSON.stringify({
        distance: totals.shippingDetails?.distance,
        warehouse: totals.shippingDetails?.nearestWarehouse.name,
        estimatedDays: totals.shippingDetails?.estimatedDays
      })
    }
  })
  
  return Response.json({ order, totals })
}
```

## Benefits

✅ **Fair Pricing**: Pay based on actual distance  
✅ **Multiple Warehouses**: Automatically use nearest location  
✅ **Free Shipping**: Still applies for orders ≥ ₹500  
✅ **Express Option**: Faster delivery at 2× cost  
✅ **Accurate Estimates**: Real delivery time based on distance  
✅ **Transparent**: Show distance and warehouse used  

## Location Detection

### Priority Order

1. **Exact Coordinates** (if provided via GPS/maps)
2. **City Lookup** (50+ major cities in database)
3. **ZIP Code Pattern** (first 2 digits indicate region)
4. **State Center** (fallback to state capital)

### Supported Cities (50+)

Major metros: Mumbai, Delhi, Bangalore, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, Jaipur, Surat, etc.

### ZIP Code Intelligence

```
PIN Code: 411001
├─ First 2 digits: 41
├─ Maps to: Maharashtra
└─ Use: Pune coordinates (state's major city)
```

## API Functions

### Shipping Calculation (lib/shipping.ts)

```typescript
// Calculate distance between coordinates
calculateDistance(lat1, lon1, lat2, lon2): number

// Find nearest warehouse
findNearestWarehouse(customerLat, customerLon): { warehouse, distance }

// Calculate shipping cost
calculateShippingCost(distance, orderTotal, method): number

// Estimate delivery days
estimateDeliveryDays(distance, method): number

// Get coordinates from address
getCoordinatesFromAddress(city, state, zipCode): Promise<coords | null>

// Complete calculation
calculateShipping(customerLocation, orderTotal, method): Promise<ShippingCalculation>
```

### Checkout (lib/checkout.ts)

```typescript
// Calculate final totals (now includes shipping calculation)
calculateCheckoutTotals(cart, address, method): Promise<CheckoutTotals>

// Returns:
{
  subtotal: number,
  shipping: number,
  tax: number,
  total: number,
  itemCount: number,
  taxBreakdown: { cgst, sgst, totalTax, taxRate },
  shippingDetails: {
    cost: number,
    estimatedDays: number,
    distance: number,
    nearestWarehouse: { name, city, state },
    method: 'standard' | 'express',
    isFreeShipping: boolean
  }
}
```

## UI Flow

### Order Summary Display

```
┌─────────────────────────────────────────┐
│ Order Summary                            │
├─────────────────────────────────────────┤
│ Subtotal:            ₹2000              │
│                                          │
│ Shipping:            ₹148               │
│  - Distance: 118 km                     │
│  - From: Mumbai Warehouse               │
│  - Method: Standard (3 days)            │
│  - Zone: Regional                       │
│                                          │
│ Tax (GST 12%):       ₹240               │
│  - CGST (6%):        ₹120               │
│  - SGST (6%):        ₹120               │
│                                          │
│ ─────────────────────────────────────   │
│ Total:               ₹2388              │
│                                          │
│ 💡 Add ₹0 for FREE shipping!            │
│                                          │
│ [Place Order]                            │
└─────────────────────────────────────────┘
```

## Future Enhancements

- 🗺️ **Google Maps Integration**: Real-time routing distance
- 📦 **Weight-Based Pricing**: Add volumetric weight factor
- 🚚 **Carrier Selection**: Let users choose carriers
- 📍 **Pin Drop**: Allow exact location selection
- 🔄 **Real-Time Tracking**: Live delivery updates
- 📊 **Shipping Analytics**: Track average costs per zone

## Security & Validation

- ✅ Shipping recalculated on server
- ✅ Coordinates validated against Indian geography
- ✅ Distance cannot be manipulated by client
- ✅ Free shipping threshold verified server-side
- ✅ Warehouse locations configurable (not exposed to client)
