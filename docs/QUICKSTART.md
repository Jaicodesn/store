# Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and add:
- PostgreSQL database URL
- Stripe API keys (get from stripe.com)
- OpenAI API key (get from platform.openai.com)

### 3. Setup Database
```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```

Visit: http://localhost:3000

## 🔑 Key Features

### Customer-Facing
- ✅ Mobile-responsive design
- ✅ Product browsing with filters
- ✅ Shopping cart & wishlist
- ✅ Secure Stripe checkout
- ✅ Order tracking
- ✅ Easy returns process
- ✅ 24/7 AI chatbot support
- ✅ Personalized AI recommendations

### Admin Dashboard
Visit: http://localhost:3000/admin

- ✅ Inventory management
- ✅ Order processing
- ✅ Returns approval
- ✅ Sales analytics
- ✅ Low stock alerts
- ✅ AI-powered insights

## 📝 Important Files

- `app/page.tsx` - Home page
- `app/admin/page.tsx` - Admin dashboard
- `app/product/[id]/page.tsx` - Product details
- `components/ai/AIChat.tsx` - AI chatbot
- `prisma/schema.prisma` - Database schema
- `app/api/*` - Backend API routes

## 🔧 Configuration

### Stripe Setup
1. Sign up at stripe.com
2. Get test API keys from Dashboard
3. Add webhook endpoint: `https://yourdomain.com/api/payment/webhook`
4. Add webhook secret to .env

### OpenAI Setup
1. Sign up at platform.openai.com
2. Create API key
3. Add to .env as OPENAI_API_KEY

### Email Setup
1. Use Gmail with App Password or any SMTP service
2. Update SMTP settings in .env

## 🎨 Customization

- **Colors**: Edit `tailwind.config.ts` primary colors
- **Logo**: Update in `components/layout/Header.tsx`
- **Content**: Modify product data in API routes
- **Styling**: Global styles in `app/globals.css`

## 📱 Mobile Testing

Test on:
- Chrome DevTools (mobile emulator)
- Real devices
- BrowserStack for cross-browser testing

## 🚢 Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

Add environment variables in Vercel dashboard.

### Other Platforms
Works on any Node.js hosting (Netlify, Railway, etc.)

## 🆘 Common Issues

**Database connection error**
- Check PostgreSQL is running
- Verify DATABASE_URL in .env

**Stripe errors**
- Ensure you're using test keys in development
- Check webhook secret matches

**AI chatbot not working**
- Verify OPENAI_API_KEY is valid
- Check API usage limits

## 📚 Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [Stripe Docs](https://stripe.com/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [OpenAI Docs](https://platform.openai.com/docs)

## 💬 Support

Need help? Check:
- README.md for full documentation
- GitHub issues
- API documentation in code comments
