# 📦 Dependencies & Requirements

## System Requirements

### Minimum Requirements
- **Node.js**: 18.17.0 or higher
- **npm**: 9.0.0 or higher
- **Docker**: 20.10.0 or higher (for containerization)
- **PostgreSQL**: 14.0 or higher
- **Redis**: 7.0 or higher

### Recommended Requirements
- **Node.js**: 20.x LTS
- **npm**: 10.x
- **Docker**: 24.x
- **PostgreSQL**: 16.x
- **Redis**: 7.2.x
- **Memory**: 4GB RAM minimum, 8GB recommended
- **Storage**: 10GB free space

---

## Production Dependencies

### Core Framework
```json
"next": "^14.0.4"              // Next.js framework
"react": "^18.2.0"              // React library
"react-dom": "^18.2.0"          // React DOM renderer
"typescript": "^5.3.3"          // TypeScript compiler
```

### Database & ORM
```json
"@prisma/client": "^5.7.1"      // Prisma ORM client
```

### Payment Processing
```json
"stripe": "^14.9.0"             // Stripe payment integration
```

### AI & Machine Learning
```json
"openai": "^4.20.1"             // OpenAI GPT-4 integration
```

### Internationalization
```json
"next-intl": "^3.9.0"           // Multi-language support (11 languages)
```

### Caching & Performance
```json
"redis": "^4.6.12"              // Redis client for caching
```

### Monitoring & Metrics
```json
"prom-client": "^15.1.0"        // Prometheus metrics client
```

### State Management
```json
"zustand": "^4.4.7"             // Lightweight state management
```

### UI & Animations
```json
"framer-motion": "^10.16.16"    // Animation library
"lucide-react": "^0.303.0"      // Icon library
"react-hot-toast": "^2.4.1"     // Toast notifications
```

### Utilities
```json
"date-fns": "^3.0.6"            // Date manipulation
"axios": "^1.6.5"               // HTTP client
"sharp": "^0.33.1"              // Image optimization
"recharts": "^2.10.3"           // Charts for analytics
```

### Security & Authentication
```json
"bcryptjs": "^2.4.3"            // Password hashing
"jsonwebtoken": "^9.0.2"        // JWT authentication
```

### Email
```json
"nodemailer": "^6.9.7"          // Email sending
```

---

## Development Dependencies

### TypeScript Types
```json
"@types/node": "^20.10.6"
"@types/react": "^18.2.46"
"@types/react-dom": "^18.2.18"
"@types/bcryptjs": "^2.4.6"
"@types/jsonwebtoken": "^9.0.5"
"@types/nodemailer": "^6.4.14"
```

### CSS & Styling
```json
"tailwindcss": "^3.4.0"         // CSS framework
"postcss": "^8.4.32"            // CSS processor
"autoprefixer": "^10.4.16"      // CSS autoprefixer
```

### Database Tools
```json
"prisma": "^5.7.1"              // Prisma CLI
```

### Code Quality
```json
"eslint": "^8.56.0"             // Linting
"eslint-config-next": "^14.0.4" // Next.js ESLint config
```

---

## External Services & API Keys Required

### Required (Core Functionality)
1. **Stripe**
   - Purpose: Payment processing
   - Keys: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
   - Cost: Free (2.9% + $0.30 per transaction)
   - Signup: https://stripe.com/register

2. **PostgreSQL**
   - Purpose: Main database
   - Connection: `DATABASE_URL`
   - Cost: $15-100/month (managed) or FREE (Docker local)
   - Options: AWS RDS, DigitalOcean, Heroku, local Docker

3. **Redis**
   - Purpose: Caching & sessions
   - Connection: `REDIS_URL`
   - Cost: $15-50/month (managed) or FREE (Docker local)
   - Options: Redis Cloud, AWS ElastiCache, DigitalOcean, local Docker

### Required (AI Features)
4. **OpenAI**
   - Purpose: AI chatbot & product recommendations
   - Key: `OPENAI_API_KEY`
   - Cost: ~$0.002/1K tokens (usage-based)
   - Free tier: $5 credit for 3 months
   - Signup: https://platform.openai.com/signup

### Required (Multi-Currency)
5. **ExchangeRate-API**
   - Purpose: Real-time currency conversion
   - Key: `CURRENCY_API_KEY`
   - Cost: FREE tier (1,500 requests/month)
   - Signup: https://www.exchangerate-api.com/

### Optional (Geolocation)
6. **ipapi.co**
   - Purpose: User location detection
   - Key: Not required for free tier
   - Cost: FREE (1,000 requests/day)
   - No signup needed

### Optional (Email)
7. **SendGrid / Mailgun**
   - Purpose: Transactional emails
   - Keys: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`
   - Cost: FREE tier (100 emails/day)
   - Optional: Can skip for testing

### Optional (Monitoring)
8. **Sentry**
   - Purpose: Error tracking
   - Key: `SENTRY_DSN`
   - Cost: FREE tier (5K errors/month)
   - Optional: For production monitoring

---

## Docker Images

### Application Container
```dockerfile
FROM node:20-alpine
# Multi-stage build
# Final size: ~150MB
```

### Database Container
```yaml
postgres:16-alpine
# Storage: 20GB recommended
# Memory: 512MB minimum
```

### Cache Container
```yaml
redis:7-alpine
# Memory: 256MB minimum
```

### Reverse Proxy
```yaml
nginx:alpine
# For load balancing & caching
```

---

## Kubernetes Requirements

### Cluster Specifications
- **Minimum**: 3 nodes, 2 vCPU, 4GB RAM each
- **Recommended**: 3-10 nodes (auto-scaling), 4 vCPU, 8GB RAM each
- **Storage**: 20GB per PostgreSQL volume

### Required K8s Components
```yaml
- Kubernetes 1.24+
- Ingress Controller (nginx)
- cert-manager (for SSL)
- Horizontal Pod Autoscaler (HPA)
- Metrics Server
- Prometheus (optional, for monitoring)
```

---

## CI/CD Requirements

### GitHub Actions
- **Runners**: GitHub-hosted (FREE for public repos)
- **Storage**: Container registry space
- **Secrets**: 
  - `KUBECONFIG_UAT`
  - `KUBECONFIG_PROD`
  - `SLACK_WEBHOOK` (optional)

### Container Registry
- GitHub Container Registry (ghcr.io) - FREE
- OR Docker Hub - FREE (1 private repo)
- OR AWS ECR - $0.10/GB/month

---

## Environment Variables

### Required
```bash
DATABASE_URL="postgresql://user:pass@host:5432/db"
REDIS_URL="redis://host:6379"
STRIPE_SECRET_KEY="sk_live_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
OPENAI_API_KEY="sk-..."
CURRENCY_API_KEY="your_key"
JWT_SECRET="generate_with_openssl"
```

### Optional
```bash
STRIPE_WEBHOOK_SECRET="whsec_..."
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your_email"
SMTP_PASS="your_password"
SENTRY_DSN="https://..."
NODE_ENV="production"
```

---

## Browser Support

### Desktop
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Mobile
- ✅ iOS Safari 14+
- ✅ Chrome Mobile 90+
- ✅ Samsung Internet 14+

---

## Installation Guide

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Update .env with your keys

# 3. Start services
docker-compose up -d

# 4. Initialize database
npx prisma generate
npx prisma db push

# 5. Start app
npm run dev
```

### Production Build
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker Build
```bash
# Build image
docker build -t ecommerce:v1 .

# Run container
docker run -p 3000:3000 --env-file .env ecommerce:v1
```

---

## Versioning

### Current Version: 1.0.0

### Version History
- **1.0.0** (Nov 2025) - Initial release
  - Full e-commerce functionality
  - Multi-language (11 languages)
  - Multi-currency (11 currencies)
  - AI chatbot & recommendations
  - Docker & Kubernetes support
  - CI/CD pipeline
  - Zero-downtime deployment

### Upgrade Path
```bash
# Update dependencies
npm update

# Rebuild containers
docker-compose build

# Update database schema
npx prisma migrate deploy
```

---

## Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution**: Ensure PostgreSQL is running and `DATABASE_URL` is correct

### Issue: "Prisma Client not found"
**Solution**: Run `npx prisma generate`

### Issue: "Module not found"
**Solution**: Run `npm install` and rebuild

### Issue: "Redis connection failed"
**Solution**: Ensure Redis is running and `REDIS_URL` is correct

### Issue: "Stripe webhook failing"
**Solution**: 
1. Run `stripe listen --forward-to localhost:3000/api/payment/webhook`
2. Copy webhook secret to `.env`

---

## Performance Benchmarks

### Expected Performance
- **Homepage load**: < 1 second
- **API response time**: < 100ms
- **Database queries**: < 50ms
- **Cache hit rate**: > 80%

### Load Capacity
- **Per pod**: ~100 concurrent users
- **3 pods**: ~300 concurrent users
- **10 pods**: ~1,000 concurrent users

---

## Security Requirements

### SSL/TLS
- **Required**: HTTPS in production
- **Implementation**: cert-manager + Let's Encrypt (FREE)

### Environment Secrets
- **Storage**: Kubernetes Secrets (encrypted at rest)
- **Rotation**: Quarterly recommended

### Database
- **Encryption**: At rest (provider managed)
- **Backups**: Daily automated backups
- **Retention**: 30 days minimum

### Dependencies
- **Audit**: Run `npm audit` regularly
- **Updates**: Monthly security patch review

---

## License Requirements

All dependencies use permissive licenses:
- **MIT License**: Next.js, React, most packages
- **Apache 2.0**: Kubernetes, Prometheus
- **BSD**: Some utilities

No GPL dependencies - safe for commercial use.

---

## Support & Documentation

- **Next.js**: https://nextjs.org/docs
- **Prisma**: https://www.prisma.io/docs
- **Stripe**: https://stripe.com/docs
- **OpenAI**: https://platform.openai.com/docs
- **Kubernetes**: https://kubernetes.io/docs

---

**Last Updated**: November 16, 2025
**Compatible with**: Node.js 18.x - 20.x
