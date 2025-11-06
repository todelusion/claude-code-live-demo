# Setup Guide

This guide will help you set up and run the ZEROZERO E-commerce Platform.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+**: [Download here](https://nodejs.org/)
- **MongoDB**: Either local installation or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier available)
- **npm or pnpm**: Comes with Node.js

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Payload CMS v3
- Next.js 15
- MongoDB adapter
- Lexical editor
- And all other dependencies

### 2. Configure MongoDB

You have two options:

#### Option A: Local MongoDB

If you have MongoDB installed locally:

```bash
# Start MongoDB
mongod

# Your .env should have:
MONGODB_URI=mongodb://localhost:27017/zerozero
```

#### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `.env`:

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/zerozero
```

### 3. Set Up Environment Variables

The `.env` file has been created with default values. Update the following:

```env
# Generate a secure random string for PAYLOAD_SECRET
PAYLOAD_SECRET=your-very-secure-random-string-here

# Update with your actual MongoDB URI
MONGODB_URI=mongodb://localhost:27017/zerozero

# If deploying, update this
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

To generate a secure secret:

```bash
# On macOS/Linux
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Run the Development Server

```bash
npm run dev
```

The application will start on [http://localhost:3000](http://localhost:3000)

### 5. Create Your First Admin User

1. Open [http://localhost:3000/admin](http://localhost:3000/admin)
2. You'll see the "Create First User" screen
3. Fill in the form:
   - Email: your-email@example.com
   - Password: (choose a secure password)
   - Name: Your Name
   - Role: Admin (this will be automatically set for the first user)
4. Click "Create First User"

You're now logged in to the admin panel!

## Exploring the Admin Panel

### Collections (Left Sidebar)

#### Admin
- **Users**: Manage all users and their roles

#### Content
- **Media**: Upload and manage images and files

#### Catalog
- **Categories**: Create product categories
- **Products**: Add and manage products

#### Commerce
- **Carts**: View active shopping carts
- **Orders**: Manage all orders

#### Marketing
- **Coupons**: Create discount codes

#### Business
- **Coupon Applications**: Review coupon requests
- **Exchange Center**: Manage redemption centers
- **Business Services**: Track service requests
- **Subscriptions**: Manage subscriptions

#### Site
- **Header**: Configure site header
- **Footer**: Configure site footer

## Testing the System

### 1. Create a Category

1. Go to **Catalog → Categories**
2. Click "Create New"
3. Fill in:
   - Name: "Electronics"
   - Slug: "electronics" (auto-generated)
4. Save

### 2. Create a Product

1. Go to **Catalog → Products**
2. Click "Create New"
3. Fill in:
   - Name: "Wireless Mouse"
   - SKU: "WM-001"
   - Category: Select "Electronics"
   - Price: 599
   - Stock: 50
4. Add an image (optional)
5. Save

### 3. Create a Coupon

1. Go to **Marketing → Coupons**
2. Click "Create New"
3. Fill in:
   - Code: "WELCOME10"
   - Discount Type: "Percentage"
   - Amount: 10
   - Valid From: Today
   - Valid To: One month from today
   - Status: Active
4. Save

### 4. Test Coupon Validation API

```bash
curl -X POST http://localhost:3000/api/coupons/validate \
  -H "Content-Type: application/json" \
  -d '{
    "code": "WELCOME10",
    "orderValue": 1000
  }'
```

Expected response:
```json
{
  "valid": true,
  "discount": 100,
  "coupon": {
    "code": "WELCOME10",
    "discountType": "percentage",
    "amount": 10
  }
}
```

## Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"

**Solution**:
- Ensure MongoDB is running (if local)
- Check your `MONGODB_URI` in `.env`
- For Atlas, ensure your IP is whitelisted

### Issue: "Module not found" errors

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue: Build errors

**Solution**:
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Issue: Port 3000 already in use

**Solution**:
```bash
# Run on a different port
PORT=3001 npm run dev
```

## Next Steps

1. **Customize Collections**: Add fields to collections in `src/collections/`
2. **Create Custom API Routes**: Add routes in `src/app/api/`
3. **Build Frontend**: Create customer-facing pages in `src/app/`
4. **Configure Stripe**: Add payment processing
5. **Deploy**: Deploy to Vercel, Railway, or your own server

## Production Deployment

See the main README.md for deployment instructions.

## Getting Help

- [Payload CMS Documentation](https://payloadcms.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Project GitHub Issues](https://github.com/your-org/zerozero-ecommerce/issues)

---

Happy Building! 🚀
