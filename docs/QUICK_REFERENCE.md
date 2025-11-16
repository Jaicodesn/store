# 🚀 Quick Reference Card

## ⚡ Getting Started (Choose One)

### Option 1: Automated Setup (Recommended)
```bash
./setup-global.sh
```

### Option 2: Manual Setup
```bash
npm install
cp .env.example .env
# Edit .env with your credentials
npx prisma generate
npx prisma db push
npm run dev
```

## 🔗 Important URLs

| Page | URL | Description |
|------|-----|-------------|
| Home | http://localhost:3000 | Landing page |
| Product | http://localhost:3000/product/[id] | Product details |
| Cart | http://localhost:3000/cart | Shopping cart |
| Returns | http://localhost:3000/returns | Returns form |
| Admin | http://localhost:3000/admin | Dashboard |

## 🔑 Required API Keys

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/db"

# Stripe (Get from stripe.com)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OpenAI (Get from platform.openai.com)
OPENAI_API_KEY=sk-...

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
```

## 📦 npm Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npx prisma studio # Open database GUI
```

## 📂 Key Files to Customize

| File | What to Change |
|------|----------------|
| `tailwind.config.ts` | Brand colors |
| `components/layout/Header.tsx` | Logo, nav items |
| `components/layout/Footer.tsx` | Company info |
| `app/page.tsx` | Home page content |
| `prisma/schema.prisma` | Database structure |

## 🎨 Color Customization

Edit `tailwind.config.ts`:
```typescript
colors: {
  primary: {
    500: '#your-color', // Main brand color
    600: '#your-color', // Darker shade
    // ... other shades
  },
}
```

## 🤖 AI Features

### Chatbot
- **Component**: `components/ai/AIChat.tsx`
- **API**: `app/api/ai/chat/route.ts`
- **Uses**: OpenAI GPT-4
- **Appears**: Floating widget (bottom-right)

### Recommendations
- **API**: `app/api/ai/recommendations/route.ts`
- **Uses**: User behavior + OpenAI
- **Triggers**: Product views, searches

## 💳 Payment Flow

1. Customer clicks "Checkout"
2. Frontend calls `/api/payment/create-intent`
3. Stripe processes payment
4. Webhook confirms at `/api/payment/webhook`
5. Order status updated
6. Email sent to customer

## 🗄️ Database Models

- **User** - Customers & admins
- **Product** - Product catalog
- **Order** - Orders & tracking
- **OrderItem** - Line items
- **Return** - Return requests
- **CartItem** - Shopping cart
- **Wishlist** - Saved items
- **Review** - Ratings & reviews
- **Address** - Shipping info
- **UserPreference** - AI data

## 🔍 Troubleshooting

### TypeScript Errors
```bash
npm install  # Install all dependencies
```

### Database Issues
```bash
npx prisma generate  # Regenerate Prisma client
npx prisma db push   # Push schema changes
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill
```

### Stripe Webhook Testing
```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/payment/webhook
```

## 📱 Mobile Testing

1. **Chrome DevTools**: F12 → Toggle device toolbar
2. **Local Network**: Use your IP instead of localhost
3. **Real Device**: Connect to same WiFi

## 🚀 Deployment Checklist

- [ ] All dependencies installed
- [ ] Environment variables set
- [ ] Database connected
- [ ] Stripe keys (production)
- [ ] OpenAI key configured
- [ ] Email service setup
- [ ] Test checkout flow
- [ ] Test on mobile
- [ ] Check all pages load
- [ ] Verify AI chatbot works

## 📊 Admin Dashboard Tabs

1. **Overview** - Stats, charts, alerts
2. **Products** - Add/edit/delete products
3. **Orders** - Manage all orders
4. **Returns** - Approve/reject returns
5. **Analytics** - AI insights

## 🎯 Feature Checklist

### Customer Features
- ✅ Browse products
- ✅ Filter & search
- ✅ Add to cart
- ✅ Wishlist
- ✅ Secure checkout
- ✅ Order tracking
- ✅ Returns
- ✅ AI chatbot

### Admin Features
- ✅ Inventory management
- ✅ Order processing
- ✅ Returns approval
- ✅ Analytics dashboard
- ✅ Low stock alerts

### AI Features
- ✅ 24/7 chatbot
- ✅ Product recommendations
- ✅ Smart search
- ✅ Demand forecasting

## 💡 Quick Tips

1. **Testing Payments**: Use Stripe test card `4242 4242 4242 4242`
2. **Database GUI**: Run `npx prisma studio`
3. **API Testing**: Use Thunder Client or Postman
4. **Mock Data**: Included in components for quick testing
5. **Hot Reload**: Changes auto-refresh in dev mode

## 📞 Help & Resources

- **README.md** - Full documentation
- **QUICKSTART.md** - 5-minute setup
- **ARCHITECTURE.md** - System diagrams
- **FILE_STRUCTURE.md** - Complete file list
- **Code Comments** - Inline explanations

## 🎓 Learning Resources

- Next.js: https://nextjs.org/docs
- Prisma: https://prisma.io/docs
- Stripe: https://stripe.com/docs
- OpenAI: https://platform.openai.com/docs
- Tailwind: https://tailwindcss.com/docs

## ⚠️ Common Mistakes

1. ❌ Forgot to copy .env.example to .env
2. ❌ Using production Stripe keys in development
3. ❌ Not running `npx prisma generate`
4. ❌ PostgreSQL not running
5. ❌ Wrong OpenAI API key

## ✅ Success Indicators

You're ready when:
- [x] `npm run dev` starts without errors
- [x] http://localhost:3000 loads
- [x] Can view products
- [x] Can add to cart
- [x] AI chatbot responds
- [x] Admin dashboard loads

## 🎉 You're Ready!

Everything is set up and documented. Just:
1. Run setup
2. Configure .env
3. Start coding!

**Happy building! 🚀**
