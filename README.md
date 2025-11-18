# Vasudhā - Global Ethnic Fashion E-Commerce

A modern, elegant e-commerce platform for ethnic and western fashion with **multi-region support**. Built with Next.js 14, TypeScript, and AI-powered features.

## 🌍 Multi-Region Architecture

Vasudhā operates globally with region-specific databases, native pricing, and localized tax/shipping:

- **🇮🇳 India**: INR (₹), GST tax, 3 warehouses (Mumbai, Delhi, Bangalore)
- **🇺🇸 United States**: USD ($), Sales Tax, 3 warehouses (NY, LA, Chicago)
- **🇪🇺 Europe**: EUR (€), VAT, 3 warehouses (London, Berlin, Paris)

**No currency conversion!** Prices set natively per region for better customer experience.

## 📚 Documentation

Quick links to get started:

- 🚀 **[docs/START_HERE.md](docs/START_HERE.md)** - Quick overview and setup
- ⚡ **[docs/QUICKSTART.md](docs/QUICKSTART.md)** - Detailed setup guide
- 🌍 **[docs/MULTI_REGION_SETUP.md](docs/MULTI_REGION_SETUP.md)** - Multi-region setup guide
- 🏗️ **[docs/MULTI_REGION_ARCHITECTURE.md](docs/MULTI_REGION_ARCHITECTURE.md)** - Architecture details
- 📦 **[docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)** - Dependencies list

## Features

### 🛍️ Customer Features
- **Elegant Design**: Rose-themed aesthetic inspired by luxury boutiques, serif typography
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop
- **Global Shopping**: Auto-detect user region (India/US/EU) with native pricing
- **Product Catalog**: Browse ethnic and western fashion with category navigation
- **Shopping Cart**: Region-aware cart with free shipping thresholds
- **Smart Tax Calculation**: GST (India), Sales Tax (US), VAT (EU) automatically calculated
- **Distance-Based Shipping**: Calculated from nearest warehouse in your region
- **Wishlist**: Save favorite items for later
- **Account Management**: Order history, wishlist, addresses, and settings
- **Secure Checkout**: Stripe/Razorpay integration with regional payment methods
- **Multi-language Support**: 11 languages with automatic locale detection
- **AI Chatbot**: 24/7 intelligent customer support
- **AI Recommendations**: Personalized product suggestions

### 👨‍💼 Admin Features
- **Inventory Management**: Add, edit, delete products with real-time stock tracking
- **Low Stock Alerts**: Automatic notifications when products are running low
- **Order Management**: View, process, and update order statuses
- **Returns Dashboard**: Approve/reject return requests with refund processing
- **Analytics**: Sales trends, revenue tracking, and AI-powered insights
- **Product SEO**: AI-generated product descriptions and meta tags

### 🤖 AI-Powered Features
- **Smart Chatbot**: Context-aware customer support using OpenAI
- **Product Recommendations**: Machine learning-based personalization
- **Demand Forecasting**: AI analytics for inventory planning
- **Auto-Generated Descriptions**: SEO-optimized product content

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Payment**: Stripe
- **AI**: OpenAI GPT-4
- **Internationalization**: next-intl (11 languages)
- **Currency**: Multi-currency support (11 currencies)
- **Caching**: Redis
- **UI Components**: Framer Motion, Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   cd store
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required environment variables:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db"
   
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   
   OPENAI_API_KEY=sk-...
   
   JWT_SECRET=your_jwt_secret
   NEXTAUTH_SECRET=your_nextauth_secret
   
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed the database (optional)**
   ```bash
   npx prisma db seed
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
store/
├── app/
│   ├── [locale]/         # Internationalized pages
│   │   ├── about/        # About page
│   │   ├── account/      # Account dashboard
│   │   ├── admin/        # Admin dashboard
│   │   ├── cart/         # Shopping cart
│   │   ├── careers/      # Careers page
│   │   ├── help/         # Help center
│   │   ├── orders/       # Order history
│   │   ├── privacy/      # Privacy policy
│   │   ├── product/[id]/ # Product details
│   │   ├── refunds/      # Refund policy
│   │   ├── returns/      # Returns page
│   │   ├── shipping/     # Shipping info
│   │   ├── shop/         # Shop pages
│   │   ├── terms/        # Terms of service
│   │   ├── wishlist/     # Wishlist page
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   └── globals.css   # Global styles
│   └── api/              # API routes
│       ├── ai/           # AI features (chat, recommendations)
│       ├── auth/         # Test token endpoint
│       ├── payment/      # Stripe payment integration
│       ├── products/     # Product CRUD operations
│       ├── returns/      # Returns management
│       ├── health/       # Health check
│       ├── ready/        # Readiness probe
│       ├── metrics/      # Prometheus metrics
│       └── swagger/      # API documentation
├── components/
│   ├── ai/               # AI chatbot component
│   └── layout/           # Header, footer (elegant design)
├── lib/
│   ├── prisma.ts         # Prisma client
│   └── geolocation.ts    # Location & currency detection
├── prisma/
│   └── schema.prisma     # Database schema
├── public/
│   ├── api-docs.html     # Swagger UI
│   └── swagger.json      # API specification
├── i18n.config.ts        # i18n configuration
├── middleware.ts         # Locale routing
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Database Schema

The application uses the following main models:

- **User**: Customer and admin accounts
- **Product**: Product catalog with images, pricing, inventory
- **Order**: Order management with status tracking
- **OrderItem**: Individual items in orders
- **Return**: Return requests and refunds
- **Review**: Product reviews and ratings
- **CartItem**: Shopping cart functionality
- **Wishlist**: Saved items
- **UserPreference**: AI personalization data

## Stripe Integration

### Setting up Stripe

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Dashboard
3. Set up a webhook endpoint at `/api/payment/webhook`
4. Add the webhook signing secret to `.env`

### Payment Flow

1. Customer initiates checkout
2. Frontend creates payment intent via `/api/payment/create-intent`
3. Stripe Elements renders payment form
4. Payment processed securely by Stripe
5. Webhook confirms payment and updates order status

## AI Features Setup

### OpenAI Configuration

1. Sign up at [platform.openai.com](https://platform.openai.com)
2. Generate an API key
3. Add to `.env` as `OPENAI_API_KEY`

### AI Chatbot

The chatbot uses GPT-4 to provide:
- Product recommendations
- Order tracking
- Returns assistance
- Size and fit guidance
- General customer support

### AI Recommendations

Personalized product suggestions based on:
- Browsing history
- Purchase history
- Favorite categories
- Similar user preferences

## Mobile Optimization

- Responsive design with mobile-first approach
- Touch-friendly UI elements
- Optimized images with Next.js Image component
- Fast loading with code splitting
- PWA support (optional)

## Browser Compatibility

Tested and optimized for:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `OPENAI_API_KEY`
   - `JWT_SECRET`
   - `REDIS_URL` (optional)
   - `CURRENCY_API_KEY` (optional)
4. Deploy

### Other Platforms

Compatible with any Node.js hosting:
- Netlify
- Railway
- AWS
- Google Cloud
- DigitalOcean

## Security Features

- SSL/TLS encryption
- Secure payment processing via Stripe
- Password hashing with bcrypt
- JWT authentication
- CSRF protection
- SQL injection prevention with Prisma

## Performance Optimization

- Server-side rendering (SSR)
- Static site generation (SSG) for product pages
- Image optimization with Next.js Image
- Code splitting and lazy loading
- Database query optimization
- CDN for static assets

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License - feel free to use for personal or commercial projects

## Support

For issues or questions:
- Open an issue on GitHub
- Contact support@fashionstore.com
- Check documentation at docs.fashionstore.com

## Roadmap

### Completed Features
- [x] Multi-language support (11 languages)
- [x] Multi-currency support (11 currencies)
- [x] Elegant boutique design
- [x] Account management
- [x] Wishlist functionality
- [x] Shopping cart
- [x] AI chatbot
- [x] Product recommendations

### Upcoming Features
- [ ] Real product data integration
- [ ] User authentication
- [ ] Social login (Google, Facebook)
- [ ] Product reviews
- [ ] Live chat with human agents
- [ ] Loyalty program
- [ ] Order tracking
- [ ] Email notifications

## Credits

Built with ❤️ using modern web technologies

- Next.js by Vercel
- Stripe for payments
- OpenAI for AI features
- Prisma for database management
