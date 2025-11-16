#!/bin/bash

# Global E-Commerce Platform Setup Script
# Supports multi-language, multi-currency, Docker, Kubernetes, CI/CD

set -e

echo "🌍 Setting up Global E-Commerce Platform..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}Checking prerequisites...${NC}"
    
    command -v node >/dev/null 2>&1 || { echo -e "${RED}Node.js is required but not installed.${NC}" >&2; exit 1; }
    command -v npm >/dev/null 2>&1 || { echo -e "${RED}npm is required but not installed.${NC}" >&2; exit 1; }
    command -v docker >/dev/null 2>&1 || { echo -e "${RED}Docker is required but not installed.${NC}" >&2; exit 1; }
    
    echo -e "${GREEN}✓ All prerequisites met${NC}"
}

# Setup environment
setup_environment() {
    echo -e "${YELLOW}Setting up environment...${NC}"
    
    if [ ! -f .env ]; then
        cat > .env << 'EOF'
# Database
DATABASE_URL="postgresql://ecommerce:password@localhost:5432/ecommerce_db"

# Redis
REDIS_URL="redis://localhost:6379"

# Stripe (Get from https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_key_here"
STRIPE_SECRET_KEY="sk_test_your_key_here"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# OpenAI (Get from https://platform.openai.com/api-keys)
OPENAI_API_KEY="sk-your_openai_key_here"

# Currency API (Get from https://www.exchangerate-api.com/)
CURRENCY_API_KEY="your_currency_api_key_here"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET="your_jwt_secret_here"

# Admin credentials
ADMIN_EMAIL="admin@fashionstore.com"
ADMIN_PASSWORD="changeme123"
EOF
        echo -e "${GREEN}✓ Created .env file (please update with your keys)${NC}"
        echo -e "${YELLOW}⚠️  Update .env with your API keys before continuing!${NC}"
    else
        echo -e "${GREEN}✓ .env file already exists${NC}"
    fi
}

# Install dependencies
install_dependencies() {
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
}

# Setup database
setup_database() {
    echo -e "${YELLOW}Setting up database...${NC}"
    
    # Start PostgreSQL with Docker
    docker-compose up -d postgres redis
    
    # Wait for PostgreSQL to be ready
    echo "Waiting for PostgreSQL to be ready..."
    sleep 5
    
    # Run migrations
    npx prisma generate
    npx prisma db push
    
    echo -e "${GREEN}✓ Database setup complete${NC}"
}

# Seed database
seed_database() {
    echo -e "${YELLOW}Seeding database with sample data...${NC}"
    
    # Create seed script if it doesn't exist
    if [ ! -f prisma/seed.ts ]; then
        cat > prisma/seed.ts << 'EOF'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create sample products
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Classic White T-Shirt',
        description: 'Comfortable cotton t-shirt',
        price: 29.99,
        category: 'Clothing',
        images: ['/products/tshirt.jpg'],
        stock: 100,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['White', 'Black', 'Gray'],
      },
    }),
    prisma.product.create({
      data: {
        name: 'Denim Jeans',
        description: 'Stylish blue jeans',
        price: 79.99,
        category: 'Clothing',
        images: ['/products/jeans.jpg'],
        stock: 50,
        sizes: ['28', '30', '32', '34', '36'],
        colors: ['Blue', 'Black'],
      },
    }),
  ])

  console.log('✓ Created sample products')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
EOF
    fi
    
    npx ts-node prisma/seed.ts
    echo -e "${GREEN}✓ Database seeded${NC}"
}

# Start development server
start_dev() {
    echo -e "${YELLOW}Starting development server...${NC}"
    npm run dev
}

# Main menu
show_menu() {
    clear
    echo "╔════════════════════════════════════════════════════╗"
    echo "║   🌍 Global E-Commerce Platform Setup             ║"
    echo "╚════════════════════════════════════════════════════╝"
    echo ""
    echo "Features:"
    echo "  ✓ 11 Languages (auto-detection)"
    echo "  ✓ 11 Currencies (real-time conversion)"
    echo "  ✓ AI Chatbot & Recommendations"
    echo "  ✓ Stripe Payments"
    echo "  ✓ Docker & Kubernetes ready"
    echo "  ✓ CI/CD Pipeline"
    echo ""
    echo "Setup Options:"
    echo "  1) Full Setup (recommended for first time)"
    echo "  2) Install dependencies only"
    echo "  3) Setup database only"
    echo "  4) Seed database"
    echo "  5) Start development server"
    echo "  6) Start with Docker Compose"
    echo "  7) Deploy to Kubernetes"
    echo "  8) Exit"
    echo ""
    read -p "Select option [1-8]: " choice
    
    case $choice in
        1)
            check_prerequisites
            setup_environment
            install_dependencies
            setup_database
            seed_database
            echo ""
            echo -e "${GREEN}✓ Setup complete!${NC}"
            echo -e "${YELLOW}Next steps:${NC}"
            echo "  1. Update .env with your API keys"
            echo "  2. Run: npm run dev"
            echo "  3. Open: http://localhost:3000"
            ;;
        2)
            install_dependencies
            ;;
        3)
            setup_database
            ;;
        4)
            seed_database
            ;;
        5)
            start_dev
            ;;
        6)
            echo -e "${YELLOW}Starting all services with Docker Compose...${NC}"
            docker-compose up -d
            echo -e "${GREEN}✓ All services started${NC}"
            echo "  App: http://localhost:3000"
            echo "  View logs: docker-compose logs -f"
            ;;
        7)
            echo -e "${YELLOW}Deploying to Kubernetes...${NC}"
            echo "Please see DEPLOYMENT.md for detailed instructions"
            ;;
        8)
            echo "Goodbye!"
            exit 0
            ;;
        *)
            echo -e "${RED}Invalid option${NC}"
            ;;
    esac
}

# Run setup
if [ "$1" == "--auto" ]; then
    # Automated setup
    check_prerequisites
    setup_environment
    install_dependencies
    setup_database
    seed_database
else
    # Interactive setup
    show_menu
fi
