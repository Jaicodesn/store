# Checkout Flow with Location-Based Tax

## Overview

The checkout process now calculates tax **only after the shipping address is entered**, based on the customer's location.

## Flow Diagram

```mermaid
flowchart TD
    Start([Customer at Cart Page]) --> ViewCart[View Cart]
    ViewCart --> ShowSubtotal[Display:<br/>Subtotal: ₹X<br/>Shipping: ₹50 or Free<br/>Estimated Total: ₹Y<br/>No Tax Yet]
    
    ShowSubtotal --> ProceedCheckout[Click Proceed to Checkout]
    ProceedCheckout --> AddressStep[Address Entry Step]
    
    AddressStep --> EnterAddress[Enter Shipping Address]
    EnterAddress --> AddressForm[Form Fields:<br/>- Name, Phone<br/>- Address Line 1, 2<br/>- City<br/>- State dropdown<br/>- ZIP Code<br/>- Country India]
    
    AddressForm --> AddressSubmit{Address<br/>Valid?}
    AddressSubmit -->|No| ValidationError[Show Validation Errors]
    ValidationError --> AddressForm
    
    AddressSubmit -->|Yes| CalculateTax[🔢 Calculate Tax]
    CalculateTax --> GetState[Extract State from Address]
    GetState --> GetAvgPrice[Calculate Average Item Price]
    GetAvgPrice --> DetermineTaxRate{Average<br/>Item Price?}
    
    DetermineTaxRate -->|< ₹1000| LowerTax[Apply 12% GST<br/>Clothing Rate]
    DetermineTaxRate -->|≥ ₹1000| StandardTax[Apply 18% GST<br/>Standard Rate]
    
    LowerTax --> CalcTaxAmount[Calculate Tax:<br/>tax = subtotal × 0.12]
    StandardTax --> CalcTaxAmount2[Calculate Tax:<br/>tax = subtotal × 0.18]
    
    CalcTaxAmount --> BreakdownTax[Tax Breakdown:<br/>CGST = tax/2<br/>SGST = tax/2]
    CalcTaxAmount2 --> BreakdownTax
    
    BreakdownTax --> CalcTotal[Calculate Final Total:<br/>total = subtotal + shipping + tax]
    CalcTotal --> ShowFinalSummary[Display Final Summary:<br/>Subtotal: ₹X<br/>Shipping: ₹Y<br/>Tax GST 12%/18%: ₹Z<br/>CGST: ₹A<br/>SGST: ₹B<br/>Total: ₹T]
    
    ShowFinalSummary --> ReviewOrder[Review Order]
    ReviewOrder --> PaymentStep[Proceed to Payment]
    PaymentStep --> PlaceOrder[Place Order with Final Total]
    PlaceOrder --> End([Order Confirmed])
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style CalculateTax fill:#fff3cd
    style ShowFinalSummary fill:#d1ecf1
```

## Implementation

### 1. Cart Page (Before Address)

```typescript
import { getCart, calculateCartTotals } from '@/lib/cart'

const cart = getCart()
const totals = calculateCartTotals(cart)

// Display:
// Subtotal: ₹{totals.subtotal}
// Shipping: ₹{totals.shipping}
// Estimated Total: ₹{totals.subtotal + totals.shipping}
// (Taxes calculated at checkout)
```

### 2. Checkout Page (After Address)

```typescript
import { getCart } from '@/lib/cart'
import { calculateCheckoutTotals, validateCheckoutAddress } from '@/lib/checkout'

const [address, setAddress] = useState<CheckoutAddress | null>(null)
const [totals, setTotals] = useState<CheckoutTotals | null>(null)

const handleAddressSubmit = (formData: CheckoutAddress) => {
  if (validateCheckoutAddress(formData)) {
    setAddress(formData)
    
    const cart = getCart()
    const checkoutTotals = calculateCheckoutTotals(cart, formData)
    setTotals(checkoutTotals)
  }
}

// Display:
// Subtotal: ₹{totals.subtotal}
// Shipping: ₹{totals.shipping}
// Tax (GST {totals.taxBreakdown.taxRate * 100}%): ₹{totals.tax}
//   - CGST: ₹{totals.taxBreakdown.cgst}
//   - SGST: ₹{totals.taxBreakdown.sgst}
// Total: ₹{totals.total}
```

### 3. API Route (Order Creation)

```typescript
// app/api/orders/route.ts
import { calculateCheckoutTotals } from '@/lib/checkout'

export async function POST(request: Request) {
  const { cartItems, shippingAddress } = await request.json()
  
  // Recalculate on server to prevent tampering
  const totals = calculateCheckoutTotals(cartItems, shippingAddress)
  
  const order = await prisma.order.create({
    data: {
      customerId: userId,
      subtotal: totals.subtotal,
      tax: totals.tax,
      shipping: totals.shipping,
      total: totals.total,
      shippingAddress,
      // ... other fields
    }
  })
  
  return Response.json({ order })
}
```

## Tax Calculation Logic

### State-Based GST

- **All Indian States**: GST applicable
- **Tax Split**: CGST (Central) + SGST (State) = Total GST

### Product-Based Rates

| Category | Condition | GST Rate |
|----------|-----------|----------|
| Clothing | Average item < ₹1000 | 12% (6% CGST + 6% SGST) |
| Clothing | Average item ≥ ₹1000 | 18% (9% CGST + 9% SGST) |
| Default | All others | 18% (9% CGST + 9% SGST) |

### Calculation Example

**Cart Items:**
- Kurta: ₹800 × 2 = ₹1600
- Dupatta: ₹400 × 1 = ₹400

**Step 1: Before Address**
```
Subtotal: ₹2000
Shipping: ₹50 (if < ₹500) or ₹0 (if ≥ ₹500)
Estimated Total: ₹2050
(Taxes will be calculated after address)
```

**Step 2: After Address (State: Maharashtra)**
```
Subtotal: ₹2000
Average Item Price: ₹2000 / 3 items = ₹666.67
GST Rate: 12% (clothing < ₹1000)

Tax Calculation:
- Total Tax: ₹2000 × 0.12 = ₹240
- CGST (6%): ₹120
- SGST (6%): ₹120

Shipping: ₹0 (free shipping ≥ ₹500)

Final Total: ₹2000 + ₹0 + ₹240 = ₹2240
```

## Benefits

✅ **Accurate Tax Calculation**: Based on actual shipping location  
✅ **Compliance**: Follows Indian GST rules  
✅ **Better UX**: Shows estimated total early, exact total after address  
✅ **Prevents Confusion**: Clear breakdown of CGST + SGST  
✅ **Security**: Tax recalculated on server to prevent tampering  

## API Functions

### Cart Operations (lib/cart.ts)
- `getCart()` - Get cart items
- `calculateCartTotals()` - Returns subtotal + shipping only

### Tax Calculation (lib/tax.ts)
- `calculateTax()` - Calculate GST based on state
- `calculateDetailedTax()` - With item breakdown
- `isValidIndianState()` - Validate state name
- `formatTaxBreakdown()` - Format for display

### Checkout (lib/checkout.ts)
- `calculateCheckoutTotals()` - Final totals with tax
- `validateCheckoutAddress()` - Validate address completeness
- `formatCheckoutSummary()` - Format summary string
- `getEstimatedTotal()` - Get pre-address estimate

## UI Flow

### Cart Page
```
┌─────────────────────────────────┐
│ Shopping Cart                    │
├─────────────────────────────────┤
│ Items: 3                         │
│                                  │
│ Subtotal:      ₹2000            │
│ Shipping:      ₹0 (Free!)       │
│ ─────────────────────────────   │
│ Estimated:     ₹2000            │
│                                  │
│ ℹ Taxes calculated at checkout   │
│                                  │
│ [Proceed to Checkout]            │
└─────────────────────────────────┘
```

### Checkout Page (Address Entry)
```
┌─────────────────────────────────┐
│ Shipping Address                 │
├─────────────────────────────────┤
│ Full Name: [_______________]    │
│ Phone:     [_______________]    │
│ Address:   [_______________]    │
│ City:      [_______________]    │
│ State:     [▼ Select State]     │
│ ZIP:       [_______________]    │
│                                  │
│ [Continue to Review]             │
└─────────────────────────────────┘
```

### Review Order (After Address)
```
┌─────────────────────────────────┐
│ Order Summary                    │
├─────────────────────────────────┤
│ Subtotal:      ₹2000            │
│ Shipping:      ₹0               │
│                                  │
│ Tax (GST 12%): ₹240             │
│  - CGST (6%):  ₹120             │
│  - SGST (6%):  ₹120             │
│ ─────────────────────────────   │
│ Total:         ₹2240            │
│                                  │
│ Ship to: Maharashtra            │
│                                  │
│ [Place Order]                    │
└─────────────────────────────────┘
```

## Notes

- Tax calculated twice: once in frontend for display, once in API for security
- Server calculation is source of truth
- State dropdown uses `INDIAN_STATES` array for validation
- Tax breakdown stored in order for record-keeping and invoices
