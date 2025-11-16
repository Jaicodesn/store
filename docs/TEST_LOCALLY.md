# 🧪 Local Testing Guide - Test Everything Before Going Live

## 🎯 Goal: Test All Features Without Spending Money

You can test **100% of features** locally using free tools and test accounts!

---

## 🚀 Quick Start: Test in 10 Minutes

```bash
# 1. Clone and install
cd /Users/jayamkondreddy/develop/store
npm install

# 2. Setup test environment
cp .env.example .env
# Update with TEST keys (see below)

# 3. Start services with Docker
docker-compose up -d

# 4. Initialize database
npx prisma generate
npx prisma db push

# 5. Start dev server
npm run dev

# 6. Open browser
open http://localhost:3000
```

---

## 🔑 Get FREE Test API Keys (5 minutes)

### 1. **Stripe Test Keys** (FREE - No Credit Card)
```bash
# Go to: https://dashboard.stripe.com/register
# After signup:
# 1. Click "Developers" → "API keys"
# 2. Toggle "Test mode" ON
# 3. Copy keys:

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_51..."
STRIPE_SECRET_KEY="sk_test_51..."

# Test cards to use:
# 4242 4242 4242 4242 - Success
# 4000 0000 0000 9995 - Declined
# 4000 0025 0000 3155 - 3D Secure
```

### 2. **OpenAI Test Key** (FREE $5 Credit)
```bash
# Go to: https://platform.openai.com/signup
# After signup: "API keys" → "Create new secret key"

OPENAI_API_KEY="sk-proj-..."

# Free tier includes:
# - $5 credit (good for ~2,500 chat messages)
# - 3 months validity
```

### 3. **Currency API** (FREE - 1,500 requests/month)
```bash
# Go to: https://app.exchangerate-api.com/sign-up
# Copy your API key:

CURRENCY_API_KEY="your_free_key"

# Free tier: 1,500 requests/month
# More than enough for testing!
```

### 4. **Geolocation** (FREE - No Signup)
```bash
# ipapi.co is FREE for 1,000 requests/day
# No API key needed!
```

---

## 📝 Complete .env File for Testing

Create `.env` in your project root:

```bash
# Database (Docker Compose handles this)
DATABASE_URL="postgresql://ecommerce:password@localhost:5432/ecommerce_db"

# Redis (Docker Compose handles this)
REDIS_URL="redis://localhost:6379"

# Stripe TEST keys (get from stripe.com/register)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_51..."
STRIPE_SECRET_KEY="sk_test_51..."
STRIPE_WEBHOOK_SECRET="whsec_test_..." # We'll generate this

# OpenAI (get from platform.openai.com)
OPENAI_API_KEY="sk-proj-..."

# Currency API (get from exchangerate-api.com)
CURRENCY_API_KEY="your_free_key"

# App URL (local testing)
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET="test_secret_for_local_development_only"

# Admin credentials (for testing admin dashboard)
ADMIN_EMAIL="admin@test.com"
ADMIN_PASSWORD="test123"
```

---

## 🐳 Start All Services with Docker

```bash
# Start PostgreSQL, Redis, and Nginx
docker-compose up -d

# Check services are running
docker-compose ps

# Expected output:
# postgres  - running on port 5432
# redis     - running on port 6379
# nginx     - running on port 80

# View logs
docker-compose logs -f
```

---

## 🧪 Test Each Feature

### ✅ **1. Multi-Language Support**

```bash
# Test in browser:
1. Visit: http://localhost:3000
2. Should auto-detect and redirect to /en/

# Manually test other languages:
http://localhost:3000/es  # Spanish
http://localhost:3000/fr  # French
http://localhost:3000/de  # German
http://localhost:3000/ja  # Japanese
http://localhost:3000/zh  # Chinese
http://localhost:3000/ar  # Arabic (RTL layout)

# Expected: All text should be in the selected language
```

**Test Checklist:**
- [ ] Page redirects to /en/ by default
- [ ] Can manually navigate to /es/, /fr/, etc.
- [ ] Product names and descriptions show in correct language
- [ ] Header/footer navigation in correct language
- [ ] Arabic shows right-to-left layout

### ✅ **2. Multi-Currency Support**

```bash
# Test currency conversion:
1. Open browser DevTools → Network tab
2. Visit: http://localhost:3000/en/
3. Check product prices

# Manually test different currencies:
# Edit localStorage in browser console:
localStorage.setItem('currency', 'EUR')
location.reload()

# Or change URL:
http://localhost:3000/es/  # Should show EUR €
http://localhost:3000/ja/  # Should show JPY ¥
http://localhost:3000/zh/  # Should show CNY ¥
```

**Test Checklist:**
- [ ] Prices convert to local currency
- [ ] Currency symbol displays correctly (€, ¥, ₹, etc.)
- [ ] Conversion rates fetched from API
- [ ] Cart totals calculate in correct currency

### ✅ **3. Payment Integration (Stripe)**

```bash
# First, setup Stripe webhook listener:
# Terminal 1:
stripe listen --forward-to localhost:3000/api/payment/webhook

# Copy the webhook secret (whsec_...) to .env
# Add to .env:
STRIPE_WEBHOOK_SECRET="whsec_..."

# Terminal 2:
npm run dev

# Test payment:
1. Add product to cart
2. Go to checkout
3. Use test card: 4242 4242 4242 4242
4. Expiry: Any future date (e.g., 12/26)
5. CVC: Any 3 digits (e.g., 123)
6. ZIP: Any 5 digits (e.g., 12345)
```

**Test Cards:**
```
Success:        4242 4242 4242 4242
Declined:       4000 0000 0000 9995
3D Secure:      4000 0025 0000 3155
Insufficient:   4000 0000 0000 9995
```

**Test Checklist:**
- [ ] Payment form loads
- [ ] Test card processes successfully
- [ ] Webhook receives payment confirmation
- [ ] Order created in database
- [ ] Success page displays

### ✅ **4. AI Chatbot**

```bash
# Test AI chat:
1. Click chat icon (bottom right)
2. Type: "What products do you recommend?"
3. Should get AI-generated response
4. Try: "Show me shirts under $50"
5. Try: "What's your return policy?"
```

**Test Checklist:**
- [ ] Chat widget appears
- [ ] Can send messages
- [ ] AI responds (uses OpenAI GPT-4)
- [ ] Responses are relevant
- [ ] Chat history persists during session

### ✅ **5. Product Recommendations**

```bash
# Test recommendations:
1. Visit a product page
2. Scroll to "You might also like" section
3. Should show 3-5 similar products

# API endpoint test:
curl http://localhost:3000/api/ai/recommendations?productId=1
```

**Test Checklist:**
- [ ] Recommendations appear on product page
- [ ] Recommendations are relevant
- [ ] Can click through to recommended products

### ✅ **6. Shopping Cart**

```bash
# Test cart:
1. Add item to cart
2. Change quantity
3. Remove item
4. Add multiple items
5. Check cart persists on page refresh
```

**Test Checklist:**
- [ ] Add to cart works
- [ ] Quantity updates
- [ ] Remove item works
- [ ] Cart total calculates correctly
- [ ] Cart persists (uses Zustand)

### ✅ **7. Admin Dashboard**

```bash
# Create admin user:
# In browser console (http://localhost:3000):
fetch('/api/admin/setup', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    email: 'admin@test.com',
    password: 'test123'
  })
})

# Visit admin:
http://localhost:3000/admin

# Login with: admin@test.com / test123
```

**Test Checklist:**
- [ ] Can login to admin
- [ ] See dashboard with stats
- [ ] View all orders
- [ ] View all products
- [ ] Analytics charts display

### ✅ **8. Returns System**

```bash
# Test returns:
1. Create an order (place test order)
2. Go to: http://localhost:3000/returns
3. Fill out return form
4. Submit request
5. Check admin panel for return request
```

**Test Checklist:**
- [ ] Return form loads
- [ ] Can select order
- [ ] Can select items to return
- [ ] Upload images works
- [ ] Reason dropdown has options
- [ ] Submit creates return request

### ✅ **9. Geolocation & Shipping**

```bash
# Test geolocation:
# In browser console:
fetch('/api/geolocation')
  .then(r => r.json())
  .then(console.log)

# Should return:
{
  "country": "US",
  "locale": "en",
  "currency": "USD",
  "shippingZone": "US",
  "shippingRate": 9.99
}
```

**Test Different Locations:**
```javascript
// Mock different countries in geolocation.ts:
// Change line ~15 from:
const response = await fetch(`https://ipapi.co/json/`)
// To:
return { country: 'GB', city: 'London' } // Test UK
```

**Test Checklist:**
- [ ] Detects country
- [ ] Sets correct currency
- [ ] Calculates shipping cost
- [ ] Shows free shipping threshold

### ✅ **10. Mobile Responsiveness**

```bash
# Test responsive design:
1. Open DevTools (F12)
2. Click device icon (Ctrl+Shift+M)
3. Test different devices:
   - iPhone 12 Pro
   - iPad
   - Samsung Galaxy S20
   - Desktop (1920x1080)
```

**Test Checklist:**
- [ ] Mobile menu works
- [ ] Product grid adjusts
- [ ] Images resize properly
- [ ] Forms are usable
- [ ] Checkout flow works on mobile
- [ ] Chat widget positioned correctly

---

## 🔍 Test with Real-Looking Data

### Add Sample Products

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.product.deleteMany()
  
  // Create sample products
  const products = [
    {
      name: 'Classic White T-Shirt',
      description: 'Premium cotton t-shirt with a comfortable fit',
      price: 29.99,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'],
      stock: 100,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['White', 'Black', 'Gray'],
    },
    {
      name: 'Denim Jeans',
      description: 'Stylish blue jeans with a modern fit',
      price: 79.99,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1542272604-787c3835535d'],
      stock: 50,
      sizes: ['28', '30', '32', '34', '36'],
      colors: ['Blue', 'Black'],
    },
    {
      name: 'Leather Jacket',
      description: 'Genuine leather jacket with classic styling',
      price: 199.99,
      category: 'Outerwear',
      images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5'],
      stock: 25,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Brown'],
    },
    {
      name: 'Running Shoes',
      description: 'Lightweight running shoes for maximum comfort',
      price: 89.99,
      category: 'Footwear',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff'],
      stock: 75,
      sizes: ['7', '8', '9', '10', '11', '12'],
      colors: ['White', 'Black', 'Blue'],
    },
    {
      name: 'Wool Sweater',
      description: 'Warm wool sweater for cold weather',
      price: 59.99,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27'],
      stock: 60,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Gray', 'Navy', 'Burgundy'],
    },
  ]

  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  console.log('✅ Database seeded with sample products!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Run seed:
```bash
npx ts-node prisma/seed.ts
```

---

## 🆓 Test on Free Cloud (Optional)

### **Option 1: Vercel (Best for Next.js)**

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel

# Follow prompts - takes 2 minutes!
# Free tier: Unlimited deployments
```

**What works on Vercel free tier:**
- ✅ Next.js app hosting
- ✅ API routes
- ✅ Environment variables
- ❌ PostgreSQL (need external DB)
- ❌ Redis (need external cache)

### **Option 2: Railway (Full Stack Free)**

```bash
# 1. Sign up: railway.app
# 2. Click "New Project" → "Deploy from GitHub"
# 3. Connect your repo
# 4. Add PostgreSQL from templates
# 5. Add Redis from templates
# 6. Auto-deploys on push!

# Free tier:
# - $5 credit/month
# - PostgreSQL included
# - Redis included
# - Enough for testing!
```

### **Option 3: Render (Free Full Stack)**

```bash
# 1. Sign up: render.com
# 2. New Web Service → Connect repo
# 3. Build command: npm run build
# 4. Start command: npm start
# 5. Add PostgreSQL (free tier)
# 6. Add Redis (free tier)

# Free tier:
# - Sleeps after 15 min inactivity
# - 750 hours/month
# - PostgreSQL 1GB
# - Perfect for testing!
```

### **Recommended for Testing: Railway** ⭐
- Easiest setup
- Full stack (app + DB + Redis)
- $5 free credit/month
- Auto-deploys from GitHub

---

## 📊 Test Kubernetes Locally (FREE)

### **Option 1: Minikube**

```bash
# Install
brew install minikube

# Start cluster
minikube start --memory=4096 --cpus=2

# Deploy your app
kubectl apply -f k8s/

# Access app
minikube service ecommerce-service -n ecommerce

# Check auto-scaling
kubectl get hpa -n ecommerce -w
```

### **Option 2: Kind (Kubernetes in Docker)**

```bash
# Install
brew install kind

# Create cluster
kind create cluster --name ecommerce-test

# Deploy
kubectl apply -f k8s/

# Test!
```

### **Option 3: Docker Desktop Kubernetes**

```bash
# Enable in Docker Desktop:
# Preferences → Kubernetes → Enable

# Deploy
kubectl config use-context docker-desktop
kubectl apply -f k8s/

# Access
kubectl port-forward -n ecommerce service/ecommerce-service 3000:3000
```

---

## ✅ Complete Testing Checklist

### **Core Features**
- [ ] Homepage loads
- [ ] Products display with images
- [ ] Product detail page works
- [ ] Add to cart works
- [ ] Cart updates correctly
- [ ] Checkout flow works
- [ ] Payment processes (test mode)
- [ ] Order confirmation appears

### **Multi-Language**
- [ ] Auto-detects language
- [ ] Can switch languages manually
- [ ] All text translates
- [ ] RTL works for Arabic

### **Multi-Currency**
- [ ] Prices convert automatically
- [ ] Currency symbols correct
- [ ] Checkout uses correct currency
- [ ] Stripe accepts payment in local currency

### **AI Features**
- [ ] Chat widget appears
- [ ] Chat responds intelligently
- [ ] Product recommendations relevant
- [ ] Recommendations update per product

### **Admin**
- [ ] Can login to admin
- [ ] Dashboard shows stats
- [ ] Can view orders
- [ ] Can view products
- [ ] Analytics charts work

### **Returns**
- [ ] Return form loads
- [ ] Can submit return request
- [ ] Appears in admin panel

### **Performance**
- [ ] Page load < 3 seconds
- [ ] Images lazy load
- [ ] No console errors
- [ ] Mobile smooth scrolling

### **Cross-Browser**
- [ ] Chrome works
- [ ] Safari works
- [ ] Firefox works
- [ ] Edge works
- [ ] Mobile browsers work

---

## 🐛 Debugging Issues

### **Issue: "Cannot connect to database"**
```bash
# Check PostgreSQL is running:
docker-compose ps postgres

# Restart if needed:
docker-compose restart postgres

# Check logs:
docker-compose logs postgres
```

### **Issue: "Stripe payment failing"**
```bash
# 1. Check webhook listener is running:
stripe listen --forward-to localhost:3000/api/payment/webhook

# 2. Verify webhook secret in .env:
STRIPE_WEBHOOK_SECRET="whsec_..."

# 3. Check test mode is ON in Stripe dashboard
```

### **Issue: "OpenAI API not responding"**
```bash
# Check API key is valid:
curl https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-4","messages":[{"role":"user","content":"Hi"}]}'

# Check you have credits:
# Visit: https://platform.openai.com/account/usage
```

### **Issue: "Currency conversion not working"**
```bash
# Test API directly:
curl "https://v6.exchangerate-api.com/v6/YOUR_KEY/latest/USD"

# Check free tier limits:
# Visit: https://app.exchangerate-api.com/dashboard
```

### **Issue: "Prisma errors"**
```bash
# Regenerate client:
npx prisma generate

# Reset database:
npx prisma db push --force-reset

# Reseed:
npx ts-node prisma/seed.ts
```

---

## 📈 Performance Testing

### **Load Testing with Apache Bench**

```bash
# Install (macOS)
# Already installed!

# Test homepage (100 requests, 10 concurrent):
ab -n 100 -c 10 http://localhost:3000/

# Test API endpoint:
ab -n 1000 -c 50 http://localhost:3000/api/products

# Expected results:
# - Requests per second: > 100
# - Average response time: < 100ms
```

### **Load Testing with k6**

```bash
# Install
brew install k6

# Create test script:
cat > load-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up
    { duration: '1m', target: 20 },   // Stay at 20 users
    { duration: '10s', target: 0 },   // Ramp down
  ],
};

export default function () {
  let response = http.get('http://localhost:3000/');
  check(response, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
EOF

# Run test
k6 run load-test.js
```

---

## 💰 Cost of Testing: $0

| Service | Cost | Usage |
|---------|------|-------|
| Docker (local) | FREE | Unlimited |
| PostgreSQL (Docker) | FREE | Unlimited |
| Redis (Docker) | FREE | Unlimited |
| Stripe Test Mode | FREE | Unlimited test transactions |
| OpenAI Free Tier | FREE | $5 credit (~2,500 messages) |
| Currency API | FREE | 1,500 requests/month |
| Geolocation (ipapi.co) | FREE | 1,000 requests/day |
| Vercel Hosting | FREE | Unlimited deployments |
| Railway Testing | FREE | $5 credit/month |
| **TOTAL** | **$0** | **Perfect for testing!** |

---

## 🎯 Testing Timeline

```
Day 1 (2 hours):
- Setup development environment
- Get API keys
- Start Docker services
- Run basic tests

Day 2 (3 hours):
- Test all features thoroughly
- Check multi-language
- Test multi-currency
- Test payments with Stripe

Day 3 (2 hours):
- Test on mobile devices
- Performance testing
- Fix any bugs
- Deploy to free cloud (optional)

Day 4 (1 hour):
- Final checks
- Create test user accounts
- Document any issues
- Ready for production!
```

---

## ✅ You're Ready When...

- [ ] All features work locally
- [ ] No console errors
- [ ] Test payments process successfully
- [ ] Multi-language switching works
- [ ] Multi-currency conversion accurate
- [ ] Mobile responsive
- [ ] Load testing passed (>100 req/s)
- [ ] Admin dashboard accessible
- [ ] AI chatbot responds
- [ ] Returns system works

---

## 🚀 Next Steps

1. **Test Everything Locally** (Use this guide!)
2. **Fix Any Issues** (Debug before deployment)
3. **Deploy to Free Cloud** (Railway/Vercel for testing)
4. **Share with Friends** (Get real user feedback)
5. **Go Live on Production** (When ready!)

---

**Bottom Line:** You can test **everything** for **FREE** before spending a penny on cloud hosting! 🎉

**Start now:**
```bash
docker-compose up -d && npm run dev
```
