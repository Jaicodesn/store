# E-Commerce Fashion Store

A modern, full-stack e-commerce platform built with Next.js 14, TypeScript, and AI-powered features.

## 📚 Documentation

All detailed documentation has been organized in the **`/docs`** folder:

- 🚀 **[START_HERE.md](docs/START_HERE.md)** - Begin here for overview
- ⚡ **[QUICKSTART.md](docs/QUICKSTART.md)** - Quick setup guide  
- 🚢 **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Production deployment (Docker, K8s, CI/CD)
- 🧪 **[TEST_LOCALLY.md](docs/TEST_LOCALLY.md)** - Test features locally for free
- 🏗️ **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System architecture
- 🌍 **[GLOBAL_FEATURES.md](docs/GLOBAL_FEATURES.md)** - Multi-language/currency guide
- 📦 **[REQUIREMENTS.md](docs/REQUIREMENTS.md)** - Dependencies and requirements
- 📖 **[QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md)** - Command cheat sheet

## Features

### 🛍️ Customer Features
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop
- **Product Catalog**: Browse products with advanced filtering by category, size, color, and price
- **Product Pages**: Multiple high-quality images, detailed descriptions, reviews, and size guides
- **Shopping Cart**: Add to cart with size/color selection
- **Wishlist**: Save favorite items for later
- **Secure Checkout**: Stripe integration with support for cards, Apple Pay, Google Pay
- **Order Tracking**: Real-time order status updates
- **Returns Management**: Easy 30-day return process with automated workflows
- **AI Chatbot**: 24/7 intelligent customer support for FAQs, recommendations, and order tracking
- **AI Recommendations**: Personalized product suggestions based on browsing history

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
- **State Management**: Zustand
- **UI Components**: Framer Motion, Lucide React
- **Charts**: Recharts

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
│   ├── api/              # API routes
│   │   ├── ai/           # AI features (chat, recommendations)
│   │   ├── payment/      # Stripe payment integration
│   │   ├── products/     # Product CRUD operations
│   │   └── returns/      # Returns management
│   ├── admin/            # Admin dashboard
│   ├── product/          # Product pages
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/
│   ├── ai/               # AI chatbot component
│   └── layout/           # Header, footer, navigation
├── lib/
│   └── prisma.ts         # Prisma client instance
├── prisma/
│   └── schema.prisma     # Database schema
├── public/               # Static assets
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
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

Compatible with any Node.js hosting:
- Netlify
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

### Upcoming Features
- [ ] Multi-language support
- [ ] Currency conversion
- [ ] Social login (Google, Facebook)
- [ ] Product comparison
- [ ] Gift cards
- [ ] Subscription box service
- [ ] AR try-on feature
- [ ] Voice search
- [ ] Live chat with human agents
- [ ] Loyalty program
- [ ] Referral system

## Credits

Built with ❤️ using modern web technologies

- Next.js by Vercel
- Stripe for payments
- OpenAI for AI features
- Prisma for database management
