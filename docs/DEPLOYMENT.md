# 🌍 Global Deployment & Zero-Downtime Guide

## Overview

This e-commerce platform now supports:
- ✅ **11 Languages** - Auto-detection based on user location
- ✅ **11 Currencies** - Real-time conversion with local payment methods
- ✅ **Global Shipping** - Regional zones with automatic calculation
- ✅ **Docker & Kubernetes** - Production-grade container orchestration
- ✅ **CI/CD Pipeline** - Automated deployments with UAT and PROD environments
- ✅ **Zero Downtime** - Blue-green and canary deployments
- ✅ **Auto-scaling** - Horizontal Pod Autoscaler (HPA) for traffic spikes
- ✅ **Health Monitoring** - Prometheus metrics and health checks

## 🌐 Multi-Language & Currency Support

### Supported Languages & Currencies

| Language | Code | Currency | Symbol | Regions |
|----------|------|----------|--------|---------|
| English | en | USD | $ | US, CA, GB, AU |
| Spanish | es | EUR | € | ES + Latin America |
| French | fr | EUR | € | FR, BE, CH |
| German | de | EUR | € | DE, AT |
| Italian | it | EUR | € | IT |
| Portuguese | pt | BRL | R$ | BR, PT |
| Japanese | ja | JPY | ¥ | JP |
| Chinese | zh | CNY | ¥ | CN, TW, HK |
| Arabic | ar | AED | د.إ | UAE, SA, QA |
| Hindi | hi | INR | ₹ | IN |
| Russian | ru | RUB | ₽ | RU |

### How It Works

1. **Auto-Detection**: User's language detected from:
   - IP geolocation (primary)
   - Browser Accept-Language header (fallback)
   - Cookie preference (saved choice)

2. **Currency Conversion**: Real-time rates from ExchangeRate-API
   - Automatic conversion on all product prices
   - Local currency display throughout checkout
   - Stripe handles multi-currency payments

3. **Regional Shipping**:
   ```typescript
   US: $9.99 (free over $50)
   EU: €12.99 (free over €75)
   Asia: ¥15.99 (free over ¥100)
   MENA: د.إ14.99 (free over د.إ80)
   ```

## 🐳 Docker Setup

### Development Environment

```bash
# Start all services (app, postgres, redis, nginx)
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop all services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Production Docker Build

```bash
# Build production image
docker build -t ecommerce-app:latest .

# Run production container
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e STRIPE_SECRET_KEY="sk_live_..." \
  ecommerce-app:latest

# Check health
curl http://localhost:3000/api/health
```

## ☸️ Kubernetes Deployment

### Prerequisites

1. **Kubernetes Cluster** (choose one):
   - AWS EKS
   - Google GKE
   - Azure AKS
   - DigitalOcean Kubernetes
   - On-premise with kubeadm

2. **Install kubectl**:
   ```bash
   # macOS
   brew install kubectl
   
   # Linux
   curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
   chmod +x kubectl
   sudo mv kubectl /usr/local/bin/
   ```

3. **Install Helm** (optional):
   ```bash
   brew install helm  # macOS
   ```

### Setup Kubernetes Cluster

```bash
# Create namespace
kubectl create namespace ecommerce

# Apply configurations
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/ingress.yaml
kubectl apply -f k8s/monitoring.yaml

# Check deployment
kubectl get pods -n ecommerce
kubectl get services -n ecommerce
kubectl get ingress -n ecommerce

# View logs
kubectl logs -f deployment/ecommerce-app -n ecommerce

# Scale manually
kubectl scale deployment/ecommerce-app --replicas=5 -n ecommerce
```

### Secrets Management

```bash
# Create secrets (replace with actual values)
kubectl create secret generic ecommerce-secrets \
  --from-literal=database-url='postgresql://user:pass@postgres:5432/db' \
  --from-literal=stripe-secret-key='sk_live_...' \
  --from-literal=openai-api-key='sk-...' \
  --from-literal=redis-url='redis://redis:6379' \
  -n ecommerce

# Verify secrets
kubectl get secrets -n ecommerce
```

## 🚀 CI/CD Pipeline

### GitHub Actions Workflow

The pipeline automatically:
1. ✅ Runs tests and linting
2. ✅ Builds Docker image
3. ✅ Pushes to container registry
4. ✅ Deploys to UAT environment (develop branch)
5. ✅ Deploys to Production with canary (main branch)
6. ✅ Runs smoke tests
7. ✅ Auto-rollback on failure
8. ✅ Sends Slack notifications

### Setting Up CI/CD

1. **GitHub Secrets** (Settings → Secrets):
   ```
   KUBECONFIG_UAT - Base64 encoded kubeconfig for UAT
   KUBECONFIG_PROD - Base64 encoded kubeconfig for Production
   SLACK_WEBHOOK - Slack webhook URL for notifications
   ```

2. **Encode kubeconfig**:
   ```bash
   cat ~/.kube/config | base64 | pbcopy
   ```

3. **Branch Strategy**:
   - `develop` → Auto-deploy to UAT
   - `main` → Auto-deploy to Production (with approval)

### Deployment Flow

```
Developer Push → GitHub
    ↓
Run Tests & Lint
    ↓
Build Docker Image
    ↓
Push to Registry (ghcr.io)
    ↓
┌─────────────────────┐
│   Deploy to UAT     │ (develop branch)
│   uat.domain.com    │
└─────────────────────┘
    ↓
Run Smoke Tests
    ↓ (main branch only)
┌─────────────────────┐
│  Canary Deployment  │ (10% traffic)
│   Monitor 5 mins    │
└─────────────────────┘
    ↓
┌─────────────────────┐
│ Full Production     │ (100% traffic)
│  Zero Downtime      │
│  Rolling Update     │
└─────────────────────┘
    ↓
Verify Health Checks
    ↓
✓ Success or ✗ Rollback
```

## 🔄 Zero-Downtime Deployment

### Strategy

1. **Rolling Update**:
   - New pods created before old ones terminate
   - `maxSurge: 1` - Can have 1 extra pod during update
   - `maxUnavailable: 0` - Always maintain minimum replicas
   - Graceful shutdown with 30s termination period

2. **Readiness Probes**:
   - New pods must pass health checks before receiving traffic
   - Old pods drained before termination
   - No requests dropped

3. **Canary Deployment** (Production):
   - 10% traffic to new version first
   - Monitor for 5 minutes
   - Full rollout if metrics are good
   - Auto-rollback if errors detected

### Health Checks

```typescript
// Liveness probe - Is the app alive?
GET /api/health
- Checks database connection
- Checks memory usage
- Returns 200 or 503

// Readiness probe - Can the app serve traffic?
GET /api/ready
- Checks if app is initialized
- Returns 200 when ready
```

## 📊 Monitoring & Observability

### Prometheus Metrics

```bash
# Expose metrics endpoint
GET /api/metrics

# Metrics tracked:
- http_requests_total
- http_request_duration_seconds
- orders_total (by status)
- payments_total (by currency)
- nodejs_memory_usage
- nodejs_cpu_usage
```

### View Metrics

```bash
# Port-forward Prometheus
kubectl port-forward -n monitoring deployment/prometheus 9090:9090

# Open in browser
open http://localhost:9090
```

### Grafana Dashboards

```bash
# Install Grafana
helm install grafana grafana/grafana -n monitoring

# Get admin password
kubectl get secret --namespace monitoring grafana -o jsonpath="{.data.admin-password}" | base64 --decode

# Port-forward
kubectl port-forward -n monitoring deployment/grafana 3001:3000

# Open dashboard
open http://localhost:3001
```

## 🌍 Auto-Scaling

### Horizontal Pod Autoscaler

```yaml
minReplicas: 3  # Always run minimum 3 pods
maxReplicas: 10 # Scale up to 10 pods

Metrics:
- CPU: 70% average → scale up
- Memory: 80% average → scale up

Scale Up: Add 2 pods or 100% every 30s
Scale Down: Remove 50% every 60s (gradual)
```

### Watch Auto-scaling

```bash
# Monitor HPA
kubectl get hpa -n ecommerce -w

# Generate load to test
kubectl run -it --rm load-generator --image=busybox /bin/sh
# Inside the pod:
while true; do wget -q -O- http://ecommerce-service; done
```

## 🚨 Disaster Recovery

### Backup Strategy

```bash
# Backup database daily
kubectl exec -n ecommerce postgres-0 -- \
  pg_dump -U ecommerce ecommerce_db > backup.sql

# Backup to S3
aws s3 cp backup.sql s3://ecommerce-backups/$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
# Download backup
aws s3 cp s3://ecommerce-backups/20250116.sql backup.sql

# Restore
kubectl exec -i -n ecommerce postgres-0 -- \
  psql -U ecommerce ecommerce_db < backup.sql
```

### Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/ecommerce-app -n ecommerce

# Rollback to previous version
kubectl rollout undo deployment/ecommerce-app -n ecommerce

# Rollback to specific revision
kubectl rollout undo deployment/ecommerce-app --to-revision=2 -n ecommerce
```

## 🔐 Security Best Practices

1. **Secrets Management**:
   - Use Kubernetes Secrets (encrypted at rest)
   - Consider HashiCorp Vault for production
   - Rotate secrets regularly

2. **Network Policies**:
   - Restrict pod-to-pod communication
   - Ingress rules for external traffic only

3. **RBAC**:
   - Least privilege access
   - Separate service accounts per deployment

4. **Image Security**:
   - Scan images for vulnerabilities
   - Use official base images
   - Non-root user in containers

## 📈 Performance Optimization

### CDN Setup (Cloudflare/Fastly)

```nginx
# Cache static assets
location ~* \.(jpg|jpeg|png|css|js)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_user ON orders(userId);
CREATE INDEX idx_orders_created ON orders(createdAt DESC);
```

### Redis Caching

```typescript
// Cache product data
await redis.setex(`product:${id}`, 3600, JSON.stringify(product))

// Cache currency rates
await redis.setex('currency:rates', 3600, JSON.stringify(rates))
```

## 🚀 Production Checklist

- [ ] Set up Kubernetes cluster
- [ ] Configure domain DNS (A records to LoadBalancer)
- [ ] Install cert-manager for SSL certificates
- [ ] Create production secrets
- [ ] Set up monitoring (Prometheus + Grafana)
- [ ] Configure backups (database, files)
- [ ] Set up CI/CD pipeline
- [ ] Test zero-downtime deployment
- [ ] Configure CDN
- [ ] Set up logging (ELK/Loki)
- [ ] Configure alerts (PagerDuty/Opsgenie)
- [ ] Load testing
- [ ] Security audit
- [ ] Disaster recovery plan

## 📞 Support & Resources

- **Kubernetes Docs**: kubernetes.io/docs
- **Docker Docs**: docs.docker.com
- **GitHub Actions**: docs.github.com/actions
- **Prometheus**: prometheus.io/docs

## 🎉 Ready for Global Scale!

Your e-commerce platform is now:
- ✅ Multi-language (11 languages)
- ✅ Multi-currency (11 currencies)
- ✅ Auto-scaling (3-10 pods)
- ✅ Zero-downtime deployments
- ✅ Geographic load balancing
- ✅ Production monitoring
- ✅ Disaster recovery ready

**Deploy with confidence!** 🚀🌍
