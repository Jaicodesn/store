# Return Label & Drop-Off System

Complete guide for customer return shipping with label generation and carrier drop-off options.

---

## Overview

The return system allows customers to:
1. **Print Return Labels** - Generate prepaid shipping labels to attach to return packages
2. **Get Drop-Off Codes** - Receive QR codes to drop off returns at carrier centers without printing
3. **Schedule Pickups** - Request carrier to pick up returns from their doorstep
4. **Track Return Shipments** - Monitor return package status until warehouse receives it

---

## Return Flow

```mermaid
flowchart TD
    Start([Customer Requests Return]) --> RequestAPI[POST /api/returns]
    RequestAPI --> CreateReturn[(Create Return Record<br/>status=REQUESTED)]
    CreateReturn --> AdminReview[Admin Reviews Request]
    
    AdminReview --> ApproveDecision{Approve?}
    ApproveDecision -->|No| Reject[Reject Return<br/>status=REJECTED]
    ApproveDecision -->|Yes| Approve[Approve Return<br/>status=APPROVED]
    
    Approve --> CustomerNotify[Notify Customer:<br/>Return Approved]
    CustomerNotify --> ChooseMethod{Customer Chooses<br/>Return Method}
    
    ChooseMethod -->|Drop-Off| GenerateDropOff[POST /api/returns/:id/label<br/>returnMethod: DROP_OFF]
    ChooseMethod -->|Pickup| GeneratePickup[POST /api/returns/:id/label<br/>returnMethod: PICKUP]
    
    GenerateDropOff --> CreateCode[Generate Return Code<br/>e.g., RET-20250118-ABC123]
    GeneratePickup --> CreateCode
    
    CreateCode --> CarrierAPI[Call Carrier API<br/>UPS/FedEx/DHL/etc.]
    CarrierAPI --> GenerateLabel[(Generate Label PDF<br/>+ Tracking Number)]
    
    GenerateLabel --> UpdateReturn[(UPDATE Return:<br/>status=LABEL_GENERATED<br/>returnCode, returnLabel<br/>trackingNumber)]
    
    UpdateReturn --> MethodSplit{Return<br/>Method?}
    
    MethodSplit -->|Drop-Off| ShowDropOff[Show Customer:<br/>✓ Return Code<br/>✓ QR Code<br/>✓ Nearest Location<br/>✓ Hours & Directions]
    MethodSplit -->|Pickup| ShowPickup[Show Customer:<br/>✓ Return Label PDF<br/>✓ Pickup Date/Time<br/>✓ Instructions]
    
    ShowDropOff --> CustomerShips[Customer Ships Package]
    ShowPickup --> CustomerShips
    
    CustomerShips --> InTransit[(UPDATE Return:<br/>status=IN_TRANSIT<br/>via carrier webhook)]
    
    InTransit --> WarehouseReceives[Warehouse Receives Package]
    WarehouseReceives --> UpdateReceived[(UPDATE Return:<br/>status=RECEIVED<br/>returnReceived=now)]
    
    UpdateReceived --> Inspect[Warehouse Inspects Items]
    Inspect --> InspectDecision{Items<br/>Acceptable?}
    
    InspectDecision -->|No| RejectAfterInspect[status=REJECTED<br/>Notify Customer]
    InspectDecision -->|Yes| UpdateInspected[(status=INSPECTED)]
    
    UpdateInspected --> ProcessRefund[Process Refund<br/>status=REFUNDED]
    ProcessRefund --> RestoreStock[(Restore Product Stock)]
    RestoreStock --> End([Return Complete])
    
    style Start fill:#e1f5e1
    style End fill:#d4edda
    style Reject fill:#f8d7da
    style RejectAfterInspect fill:#f8d7da
    style CreateCode fill:#fff3cd
    style UpdateReturn fill:#d1ecf1
```

---

## Database Schema

### Return Model (Updated)

```prisma
model Return {
  id          String       @id @default(cuid())
  orderId     String
  order       Order        @relation(fields: [orderId], references: [id])
  
  reason      String
  description String       @db.Text
  status      ReturnStatus @default(REQUESTED)
  
  items       Json         // Array of items to return
  refundAmount Float
  
  // Return Shipping (NEW)
  returnMethod    String?      // "PICKUP" or "DROP_OFF"
  returnCode      String?      @unique // e.g., "RET-20250118-ABC123"
  returnLabel     String?      // URL to printable label PDF
  returnTrackingNumber String?
  returnCarrier   String?      // Carrier handling return shipment
  pickupScheduled DateTime?    // Scheduled pickup date/time
  dropOffLocation String?      // Carrier center location for drop-off
  
  approvedAt  DateTime?
  refundedAt  DateTime?
  returnReceived DateTime?    // When warehouse receives returned items
  
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  
  @@index([orderId])
  @@index([status])
  @@index([returnCode])
}

enum ReturnStatus {
  REQUESTED         // Customer requested return
  APPROVED          // Admin approved return
  LABEL_GENERATED   // Return label/code generated
  IN_TRANSIT        // Customer shipped items back
  RECEIVED          // Warehouse received items
  INSPECTED         // Items inspected by warehouse
  REJECTED          // Return request rejected
  REFUNDED          // Refund processed
}
```

---

## API Endpoints

### 1. Generate Return Label

**Endpoint:** `POST /api/returns/:id/label`

**Description:** Generate a return shipping label or drop-off code after return is approved.

**Request Body:**
```json
{
  "returnMethod": "DROP_OFF"  // or "PICKUP"
}
```

**Response:**
```json
{
  "success": true,
  "returnCode": "RET-20250118-ABC123",
  "returnLabel": "/api/returns/clx123abc/label.pdf",
  "trackingNumber": "1Z999AA10123456784",
  "carrier": "UPS",
  "returnMethod": "DROP_OFF",
  
  // For DROP_OFF method:
  "dropOffLocation": "UPS Store - 123 Main St, New York, NY 10001",
  "dropOffInstructions": "1. Print return label or show return code\n2. Package items securely\n3. Visit UPS location...",
  
  // For PICKUP method:
  "pickupDate": "2025-01-19T10:00:00Z",
  "pickupInstructions": "1. Print and attach return label\n2. Keep package ready..."
}
```

**Use Cases:**

**Drop-Off Method:**
```bash
# Customer generates drop-off code
curl -X POST https://yourdomain.com/api/returns/clx123abc/label \
  -H "Content-Type: application/json" \
  -d '{"returnMethod": "DROP_OFF"}'
```

**Pickup Method:**
```bash
# Customer requests pickup
curl -X POST https://yourdomain.com/api/returns/clx123abc/label \
  -H "Content-Type: application/json" \
  -d '{"returnMethod": "PICKUP"}'
```

### 2. Get Return Label Details

**Endpoint:** `GET /api/returns/:id/label`

**Description:** Retrieve existing return label information.

**Response:**
```json
{
  "id": "clx123abc",
  "returnCode": "RET-20250118-ABC123",
  "returnLabel": "/api/returns/clx123abc/label.pdf",
  "returnTrackingNumber": "1Z999AA10123456784",
  "returnCarrier": "UPS",
  "returnMethod": "DROP_OFF",
  "dropOffLocation": "UPS Store - 123 Main St, New York, NY 10001",
  "pickupScheduled": null,
  "status": "LABEL_GENERATED"
}
```

---

## Frontend Implementation

### Return Request Page

```tsx
// app/[locale]/returns/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ReturnRequestPage({ params }: { params: { orderId: string } }) {
  const router = useRouter()
  const [returnMethod, setReturnMethod] = useState<'DROP_OFF' | 'PICKUP'>('DROP_OFF')
  const [loading, setLoading] = useState(false)

  const handleGenerateLabel = async (returnId: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/returns/${returnId}/label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnMethod }),
      })

      const data = await res.json()

      if (data.success) {
        if (returnMethod === 'DROP_OFF') {
          // Show drop-off instructions
          alert(`Return Code: ${data.returnCode}\n\nDrop-off at: ${data.dropOffLocation}\n\n${data.dropOffInstructions}`)
        } else {
          // Show pickup confirmation
          alert(`Return Label Generated!\n\nPickup scheduled: ${new Date(data.pickupDate).toLocaleDateString()}\n\nDownload your label: ${data.returnLabel}\n\n${data.pickupInstructions}`)
          
          // Open label PDF in new tab
          window.open(data.returnLabel, '_blank')
        }
        
        router.push(`/orders/${params.orderId}`)
      }
    } catch (error) {
      console.error('Label generation error:', error)
      alert('Failed to generate return label')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Return Shipping Options</h1>
      
      <div className="space-y-4">
        {/* Drop-Off Option */}
        <div 
          className={`border-2 rounded-lg p-4 cursor-pointer ${
            returnMethod === 'DROP_OFF' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'
          }`}
          onClick={() => setReturnMethod('DROP_OFF')}
        >
          <h3 className="font-semibold text-lg">📦 Drop-Off at Carrier Center</h3>
          <p className="text-gray-600 mt-2">
            Get a return code and QR code. Drop off your package at any UPS/FedEx location.
            No need to print a label.
          </p>
          <ul className="mt-2 text-sm text-gray-500 list-disc list-inside">
            <li>No printer needed</li>
            <li>Show return code on phone</li>
            <li>Convenient carrier locations</li>
            <li>Immediate confirmation</li>
          </ul>
        </div>

        {/* Pickup Option */}
        <div 
          className={`border-2 rounded-lg p-4 cursor-pointer ${
            returnMethod === 'PICKUP' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'
          }`}
          onClick={() => setReturnMethod('PICKUP')}
        >
          <h3 className="font-semibold text-lg">🚚 Schedule Pickup</h3>
          <p className="text-gray-600 mt-2">
            Print a return label and carrier will pick up from your doorstep.
            Pickup scheduled for next business day.
          </p>
          <ul className="mt-2 text-sm text-gray-500 list-disc list-inside">
            <li>Doorstep pickup</li>
            <li>Print return label</li>
            <li>Next day pickup</li>
            <li>Stay home convenience</li>
          </ul>
        </div>
      </div>

      <button
        onClick={() => handleGenerateLabel('return-id-here')}
        disabled={loading}
        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Generating...' : 'Generate Return Label'}
      </button>
    </div>
  )
}
```

### Return Label Display Component

```tsx
// components/ReturnLabelDisplay.tsx
'use client'

import { useState, useEffect } from 'react'
import QRCode from 'qrcode'

interface ReturnLabelProps {
  returnId: string
}

export default function ReturnLabelDisplay({ returnId }: ReturnLabelProps) {
  const [labelData, setLabelData] = useState<any>(null)
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')

  useEffect(() => {
    fetchLabelData()
  }, [returnId])

  const fetchLabelData = async () => {
    const res = await fetch(`/api/returns/${returnId}/label`)
    const data = await res.json()
    setLabelData(data)

    // Generate QR code for return code
    if (data.returnCode) {
      const qrUrl = await QRCode.toDataURL(data.returnCode)
      setQrCodeUrl(qrUrl)
    }
  }

  if (!labelData) return <div>Loading...</div>

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4">Return Shipping Details</h2>
      
      {/* Return Code with QR */}
      <div className="text-center mb-6">
        <p className="text-sm text-gray-600 mb-2">Return Code</p>
        <p className="text-2xl font-mono font-bold mb-4">{labelData.returnCode}</p>
        {qrCodeUrl && (
          <img src={qrCodeUrl} alt="Return QR Code" className="mx-auto w-48 h-48" />
        )}
      </div>

      {/* Tracking Number */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">Tracking Number</p>
        <p className="font-semibold">{labelData.returnTrackingNumber}</p>
      </div>

      {/* Carrier */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">Carrier</p>
        <p className="font-semibold">{labelData.returnCarrier}</p>
      </div>

      {/* Method-specific info */}
      {labelData.returnMethod === 'DROP_OFF' ? (
        <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
          <h3 className="font-semibold mb-2">📍 Drop-Off Location</h3>
          <p>{labelData.dropOffLocation}</p>
          <button className="mt-2 text-blue-600 hover:underline">
            Get Directions
          </button>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded p-4 mb-4">
          <h3 className="font-semibold mb-2">🚚 Pickup Scheduled</h3>
          <p>{new Date(labelData.pickupScheduled).toLocaleString()}</p>
          <a 
            href={labelData.returnLabel} 
            target="_blank" 
            className="mt-2 inline-block text-green-600 hover:underline"
          >
            Download Return Label PDF
          </a>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gray-50 rounded p-4">
        <h3 className="font-semibold mb-2">Instructions</h3>
        {labelData.returnMethod === 'DROP_OFF' ? (
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Package your items securely</li>
            <li>Show this QR code or return code at the carrier center</li>
            <li>Get a receipt for your records</li>
            <li>Track your return using the tracking number above</li>
          </ol>
        ) : (
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Download and print the return label</li>
            <li>Attach the label to your package</li>
            <li>Keep package ready for pickup on scheduled date</li>
            <li>Carrier will arrive between 9 AM - 5 PM</li>
          </ol>
        )}
      </div>
    </div>
  )
}
```

---

## Carrier Integration

### Production Implementation

For production, integrate with actual carrier APIs:

#### 1. **UPS (United States)**
```typescript
// lib/carriers/ups.ts
import axios from 'axios'

export async function createUPSReturnLabel(order: any, returnData: any) {
  const response = await axios.post(
    'https://onlinetools.ups.com/ship/v1/shipments',
    {
      ShipmentRequest: {
        Shipment: {
          ShipFrom: {
            // Customer address
            Address: returnData.pickupAddress,
          },
          ShipTo: {
            // Warehouse address
            Address: returnData.warehouseAddress,
          },
          Service: { Code: '03' }, // UPS Ground
          Package: returnData.packages,
        },
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.UPS_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    }
  )

  return {
    trackingNumber: response.data.ShipmentResponse.ShipmentResults.ShipmentIdentificationNumber,
    labelUrl: response.data.ShipmentResponse.ShipmentResults.PackageResults.ShippingLabel.GraphicImage,
    carrier: 'UPS',
  }
}
```

#### 2. **FedEx**
```typescript
// lib/carriers/fedex.ts
export async function createFedExReturnLabel(order: any, returnData: any) {
  // Use FedEx Ship Manager API
  // https://developer.fedex.com/api/en-us/catalog/ship/v1/docs.html
}
```

#### 3. **Delhivery (India)**
```typescript
// lib/carriers/delhivery.ts
export async function createDelhiveryReturnLabel(order: any, returnData: any) {
  const response = await axios.post(
    'https://track.delhivery.com/api/cmu/create.json',
    {
      shipments: [{
        name: returnData.customerName,
        add: returnData.pickupAddress,
        pin: returnData.pincode,
        phone: returnData.phone,
        return_name: 'Vasudha Warehouse',
        return_add: returnData.warehouseAddress,
        return_pin: returnData.warehousePincode,
        return_phone: returnData.warehousePhone,
      }],
    },
    {
      headers: {
        'Authorization': `Token ${process.env.DELHIVERY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  )

  return {
    trackingNumber: response.data.packages[0].waybill,
    labelUrl: response.data.packages[0].label_url,
    carrier: 'Delhivery',
  }
}
```

---

## Migration Script

Run this to add new fields to existing database:

```bash
npx prisma migrate dev --name add_return_label_fields
```

Migration SQL (auto-generated):
```sql
-- AlterEnum
ALTER TYPE "ReturnStatus" ADD VALUE 'LABEL_GENERATED';
ALTER TYPE "ReturnStatus" ADD VALUE 'IN_TRANSIT';
ALTER TYPE "ReturnStatus" ADD VALUE 'RECEIVED';
ALTER TYPE "ReturnStatus" ADD VALUE 'INSPECTED';

-- AlterTable
ALTER TABLE "Return" ADD COLUMN "returnMethod" TEXT;
ALTER TABLE "Return" ADD COLUMN "returnCode" TEXT;
ALTER TABLE "Return" ADD COLUMN "returnLabel" TEXT;
ALTER TABLE "Return" ADD COLUMN "returnTrackingNumber" TEXT;
ALTER TABLE "Return" ADD COLUMN "returnCarrier" TEXT;
ALTER TABLE "Return" ADD COLUMN "pickupScheduled" TIMESTAMP(3);
ALTER TABLE "Return" ADD COLUMN "dropOffLocation" TEXT;
ALTER TABLE "Return" ADD COLUMN "returnReceived" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Return_returnCode_key" ON "Return"("returnCode");
CREATE INDEX "Return_returnCode_idx" ON "Return"("returnCode");
```

---

## Testing

### Test Return Label Generation

```bash
# 1. Create return request
curl -X POST http://localhost:3000/api/returns \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order123",
    "reason": "Wrong size",
    "description": "Ordered XL but need L",
    "items": [{"productId": "prod1", "quantity": 1}],
    "refundAmount": 2999.00
  }'

# Response: { "id": "return123", ... }

# 2. Admin approves return
curl -X PATCH http://localhost:3000/api/returns \
  -H "Content-Type: application/json" \
  -d '{
    "id": "return123",
    "status": "APPROVED"
  }'

# 3. Customer generates drop-off label
curl -X POST http://localhost:3000/api/returns/return123/label \
  -H "Content-Type: application/json" \
  -d '{"returnMethod": "DROP_OFF"}'

# Response: 
# {
#   "success": true,
#   "returnCode": "RET-20250118-ABC123",
#   "trackingNumber": "1Z999AA10123456784",
#   "carrier": "UPS",
#   "dropOffLocation": "UPS Store - 123 Main St...",
#   ...
# }

# 4. Get label details
curl http://localhost:3000/api/returns/return123/label
```

---

## Customer Experience

### Drop-Off Method Flow

1. **Customer requests return** → Admin approves
2. **Customer clicks "Get Return Code"** → System generates return code with QR
3. **Customer sees:** 
   - Return Code: `RET-20250118-ABC123`
   - QR Code (can scan at carrier)
   - Nearest carrier location with hours
   - "No printer needed" message
4. **Customer packages items** → Goes to UPS/FedEx store
5. **Shows QR code** at counter → Clerk scans it
6. **Gets receipt** → Return tracked automatically

### Pickup Method Flow

1. **Customer requests return** → Admin approves
2. **Customer clicks "Schedule Pickup"** → System generates label PDF
3. **Customer sees:**
   - Download Return Label button
   - Pickup date: "Tomorrow, 9 AM - 5 PM"
   - Instructions to print and attach label
4. **Customer prints label** → Attaches to package
5. **Keeps package ready** → Carrier picks up next day
6. **Carrier scans label** → Return tracked automatically

---

## Benefits

### For Customers

✅ **No hassle** - Choose between print or no-print options  
✅ **Flexibility** - Drop-off or pickup based on preference  
✅ **Tracking** - Full visibility into return shipment status  
✅ **Speed** - Instant label/code generation after approval  
✅ **Convenience** - Multiple carrier drop-off locations nearby

### For Business

✅ **Reduced friction** - Easy returns = more sales  
✅ **Lower costs** - Negotiated carrier rates for returns  
✅ **Better tracking** - Know exactly when returns are in transit  
✅ **Automation** - Less manual processing of return shipments  
✅ **Data insights** - Track return reasons and patterns

---

## Environment Variables

Add to `.env`:

```bash
# Carrier API Keys
UPS_ACCESS_TOKEN="your_ups_access_token"
UPS_CLIENT_ID="your_ups_client_id"
UPS_CLIENT_SECRET="your_ups_client_secret"

FEDEX_API_KEY="your_fedex_api_key"
FEDEX_SECRET_KEY="your_fedex_secret_key"

DELHIVERY_API_KEY="your_delhivery_api_key"

DHL_API_KEY="your_dhl_api_key"

# Warehouse Addresses for Returns
WAREHOUSE_INDIA_ADDRESS="Your Warehouse, Mumbai, India, 400001"
WAREHOUSE_US_ADDRESS="Your Warehouse, New York, NY 10001"
WAREHOUSE_EU_ADDRESS="Your Warehouse, London, UK SW1A 1AA"
```

---

## Next Steps

1. **Run Migration**: `npx prisma migrate dev --name add_return_label_fields`
2. **Regenerate Prisma Client**: `npx prisma generate`
3. **Test API**: Use curl or Postman to test label generation
4. **Integrate Carrier API**: Replace mock functions with real carrier APIs
5. **Build Frontend**: Create return request and label display pages
6. **Add Email Notifications**: Send label/code to customer email
7. **Setup Webhooks**: Receive carrier tracking updates
8. **Add Analytics**: Track return rates, reasons, and costs

