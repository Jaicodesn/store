# 🎯 Quick Reference Guide - Global E-Commerce Platform

## 🚀 Quick Start Commands

```bash
# First time setup
chmod +x setup-global.sh
./setup-global.sh

# Or manually
npm install
docker-compose up -d postgres redis
npx prisma generate && npx prisma db push
npm run dev
```

## 📁 Key Files & Their Purpose

| File | Purpose |
|------|---------|
| `i18n.config.ts` | Language/currency/shipping zone configuration |
| `lib/geolocation.ts` | Auto-detect user location, convert currency |
| `middleware.ts` | Auto-route to correct language (`/en/*`, `/es/*`) |
| `Dockerfile` | Production container image |
| `docker-compose.yml` | Local dev with PostgreSQL + Redis + Nginx |
| `k8s/deployment.yaml` | Kubernetes deployment + auto-scaling |
| `k8s/ingress.yaml` | SSL, load balancing, traffic management |
| `.github/workflows/ci-cd.yml` | Automated CI/CD pipeline |

## 🌍 Supported Languages & Currencies

```typescript
en → USD ($)      // English - US Dollar
es → EUR (€)      // Spanish - Euro
fr → EUR (€)      // French - Euro
de → EUR (€)      // German - Euro
it → EUR (€)      // Italian - Euro
pt → BRL (R$)     // Portuguese - Brazilian Real
ja → JPY (¥)      // Japanese - Yen
zh → CNY (¥)      // Chinese - Yuan
ar → AED (د.إ)    // Arabic - Dirham
hi → INR (₹)      // Hindi - Rupee
ru → RUB (₽)      // Russian - Ruble
```

## 🔧 Environment Variables

```bash
# Required for basic functionality
DATABASE_URL="postgresql://user:pass@host:5432/db"
STRIPE_SECRET_KEY="sk_test_..."
OPENAI_API_KEY="sk-..."

# Required for multi-currency
CURRENCY_API_KEY="get_from_exchangerate-api.com"

# Required for production
REDIS_URL="redis://localhost:6379"
JWT_SECRET="generate_with: openssl rand -base64 32"
```

## 🐳 Docker Commands

```bash
# Development
docker-compose up -d              # Start all services
docker-compose logs -f app        # View app logs
docker-compose down               # Stop all services

# Production
docker build -t ecommerce:v1 .    # Build image
docker run -p 3000:3000 ecommerce:v1  # Run container
```

## ☸️ Kubernetes Commands

```bash
# Deploy
kubectl apply -f k8s/              # Deploy all manifests
kubectl get pods -n ecommerce      # Check pod status
kubectl logs -f deployment/ecommerce-app -n ecommerce  # View logs

# Scale
kubectl scale deployment/ecommerce-app --replicas=5 -n ecommerce

# Rollback
kubectl rollout undo deployment/ecommerce-app -n ecommerce

# Secrets
kubectl create secret generic ecommerce-secrets \
  --from-literal=database-url='postgresql://...' \
  --from-literal=stripe-secret-key='sk_live_...' \
  -n ecommerce
```

## 🚀 CI/CD Pipeline

```
Push to 'develop' → Auto-deploy to UAT (uat.domain.com)
Push to 'main'    → Canary (10%) → Full Production deploy
```

**Required GitHub Secrets:**
- `KUBECONFIG_UAT` - Base64 kubeconfig for UAT cluster
- `KUBECONFIG_PROD` - Base64 kubeconfig for Production cluster
- `SLACK_WEBHOOK` - Slack webhook for notifications

## 📊 Health & Monitoring

```bash
# Health checks
curl http://localhost:3000/api/health   # Liveness probe
curl http://localhost:3000/api/ready    # Readiness probe
curl http://localhost:3000/api/metrics  # Prometheus metrics

# Kubernetes health
kubectl get pods -n ecommerce           # Pod status
kubectl describe hpa -n ecommerce       # Auto-scaling status
```

## 🔄 Zero-Downtime Deployment

1. **Rolling Update**: New pods created before old ones die
2. **Readiness Probes**: Only route to healthy pods
3. **Canary Deployment**: 10% traffic → monitor → 100%
4. **Auto-Rollback**: Detects errors and reverts automatically

## 🌐 How Multi-Language/Currency Works

```typescript
// 1. User visits site
// 2. middleware.ts detects location from IP
// 3. Redirects to /en/* or /es/* etc.
// 4. geolocation.ts converts all prices to user's currency
// 5. Stripe handles payment in local currency
```

## 🗂️ Project Structure

```
app/
├── api/              # Backend API routes
│   ├── products/     # Product CRUD
│   ├── payment/      # Stripe integration
│   ├── ai/           # OpenAI chatbot
│   ├── health/       # Health checks
│   └── metrics/      # Prometheus metrics
├── cart/             # Shopping cart
├── product/[id]/     # Product details
├── admin/            # Admin dashboard
└── returns/          # Returns management

components/
├── ai/               # AI chatbot component
└── layout/           # Header, Footer

lib/
├── prisma.ts         # Database client
└── geolocation.ts    # Location detection

k8s/
├── deployment.yaml   # K8s deployment + HPA
├── ingress.yaml      # Load balancer + SSL
├── configmap.yaml    # Configuration
└── monitoring.yaml   # Prometheus setup
```

## 🎨 Customization

### Add New Language

```typescript
// i18n.config.ts
export const locales = [..., 'nl'] // Add Dutch
export const currencyMap = {
  ...
  nl: 'EUR'
}
```

### Add New Shipping Zone

```typescript
// i18n.config.ts
export const shippingZones = {
  ...
  OCEANIA: {
    countries: ['AU', 'NZ'],
    baseRate: 18.99,
    freeThreshold: 120
  }
}
```

## 📈 Performance Tips

1. **Enable CDN**: Use Cloudflare/Fastly for static assets
2. **Database Indexes**: Already configured in schema.prisma
3. **Redis Caching**: Cache product data, currency rates
4. **Image Optimization**: Use Next.js Image component
5. **Code Splitting**: Automatic with Next.js App Router

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` |
| Database connection failed | Check DATABASE_URL, ensure PostgreSQL running |
| Stripe webhook failing | Use `stripe listen --forward-to localhost:3000/api/payment/webhook` |
| Currency conversion not working | Add CURRENCY_API_KEY to .env |
| Kubernetes pod crashing | `kubectl logs pod-name -n ecommerce` |

## 📞 API Endpoints

```
GET  /api/products              # List all products
GET  /api/products/:id          # Get product details
POST /api/payment/create-intent # Create payment intent
POST /api/payment/webhook       # Stripe webhook
POST /api/ai/chat               # AI chatbot
GET  /api/ai/recommendations    # AI product recommendations
POST /api/returns               # Submit return request
GET  /api/health                # Health check
GET  /api/metrics               # Prometheus metrics
```

## 🔐 Security Checklist

- [x] Environment variables in .env (never commit)
- [x] Non-root user in Docker container
- [x] Kubernetes secrets for sensitive data
- [x] HTTPS/SSL via Ingress
- [x] Rate limiting in Nginx
- [x] Input validation in API routes
- [ ] Add WAF (Web Application Firewall)
- [ ] Regular security audits
- [ ] Dependency vulnerability scanning

## 🎯 Production Readiness

- [x] Multi-language support (11 languages)
- [x] Multi-currency support (11 currencies)
- [x] Auto-scaling (3-10 pods)
- [x] Zero-downtime deployments
- [x] Health checks & monitoring
- [x] CI/CD pipeline
- [x] Database backups (manual)
- [x] Container orchestration
- [ ] Automated backups
- [ ] Disaster recovery testing
- [ ] Load testing
- [ ] Security audit

## 📚 Additional Resources

- Full setup: `QUICKSTART.md`
- Deployment guide: `DEPLOYMENT.md`
- Architecture: `ARCHITECTURE.md`
- API documentation: `README.md`

---

**Need help?** Check the detailed guides in the root directory!
