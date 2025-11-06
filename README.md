# ZEROZERO E-commerce Platform

A comprehensive e-commerce and business management platform built with **Payload CMS v3** and **Next.js 15**.

## Features

### 🛍️ E-commerce Core
- **Product Management**: Full catalog with variants, pricing, and inventory
- **Category System**: Hierarchical product categorization
- **Shopping Cart**: Session-based cart with auto-calculation
- **Order Management**: Complete order workflow with status tracking
- **Payment Integration**: Stripe-ready payment processing

### 🎫 Marketing & Promotions
- **Coupons**: Flexible discount codes (percentage, fixed, free shipping)
- **Coupon Applications**: Customer-initiated coupon requests
- **Exchange Center**: Redemption system for vouchers and gifts

### 🏢 Business Modules
- **Business Services**: Track service requests (destruction, clearance, treatment)
- **Subscriptions**: Manage recurring service subscriptions
- **Timeline Tracking**: Monitor service progress with detailed logs

### 🔐 Authentication & Roles
- JWT-based authentication
- Role-based access control (Admin, Editor, Vendor, Customer)
- Field-level permissions

## Tech Stack

```
Backend:      Payload CMS v3
Frontend:     Next.js 15 (App Router)
Database:     MongoDB
Language:     TypeScript
Styling:      CSS (customizable)
Deployment:   Vercel / Railway / Docker
```

## Project Structure

```
zerozero-ecommerce/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (payload)/         # Payload admin UI
│   │   ├── api/               # API routes
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── collections/           # Payload Collections
│   │   ├── Users.ts
│   │   ├── Products.ts
│   │   ├── Categories.ts
│   │   ├── Carts.ts
│   │   ├── Orders.ts
│   │   ├── Coupons.ts
│   │   ├── CouponApplications.ts
│   │   ├── ExchangeCenter.ts
│   │   ├── BusinessServices.ts
│   │   ├── Subscriptions.ts
│   │   └── Media.ts
│   ├── globals/              # Global configurations
│   │   ├── Header.ts
│   │   └── Footer.ts
│   ├── lib/                  # Utility functions
│   │   ├── getPayload.ts
│   │   └── validateCoupon.ts
│   └── payload.config.ts     # Payload configuration
├── public/                   # Static assets
├── package.json
├── tsconfig.json
└── next.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance (local or MongoDB Atlas)
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-org/zerozero-ecommerce.git
cd zerozero-ecommerce
```

2. **Install dependencies**

```bash
npm install
# or
pnpm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/zerozero

# Next.js
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# Payload CMS
PAYLOAD_SECRET=your-secret-key-here

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
```

4. **Run the development server**

```bash
npm run dev
```

5. **Access the admin panel**

Open [http://localhost:3000/admin](http://localhost:3000/admin)

First-time setup will prompt you to create an admin account.

## Collections Overview

### Core Collections

#### Users
- **Roles**: Admin, Editor, Vendor, Customer
- **Auth**: Built-in JWT authentication
- **Fields**: email, password, name, role, phone, profileImage

#### Products
- **Features**: SKU tracking, variants, pricing, inventory
- **SEO**: Built-in meta tags and slug generation
- **Fields**: name, sku, slug, description, category, price, stock, variants, images

#### Categories
- **Structure**: Hierarchical (parent-child relationships)
- **Fields**: name, slug, description, parent, image, sortOrder

#### Orders
- **Auto-numbering**: ORD-000001, ORD-000002, etc.
- **Status**: pending → processing → shipped → delivered
- **Fields**: orderNumber, customer, items, addresses, payment, status

#### Coupons
- **Types**: Percentage, Fixed Amount, Free Shipping
- **Validation**: Date range, usage limits, product/category restrictions
- **Fields**: code, discountType, amount, validFrom, validTo, usageLimit

### Business Collections

#### CouponApplications
- **Purpose**: Customer coupon requests
- **Auto-numbering**: CAPPL-00001
- **Workflow**: pending → approved/rejected

#### ExchangeCenter
- **Purpose**: Voucher and gift redemption
- **Features**: Multi-vendor support, product/gift exchanges

#### BusinessServices
- **Types**: Disk destruction, document shredding, food clearance, etc.
- **Auto-numbering**: SVC-000001
- **Timeline**: Track service progress with detailed logs

#### Subscriptions
- **Types**: Monthly, Quarterly, Annual
- **Auto-numbering**: SUB-000001
- **Status**: pending → active → suspended/cancelled

## API Endpoints

### REST API

All Payload collections are automatically available via REST API:

```bash
# Products
GET    /api/products
POST   /api/products
GET    /api/products/:id
PATCH  /api/products/:id
DELETE /api/products/:id

# Orders
GET    /api/orders
POST   /api/orders
GET    /api/orders/:id

# Users (Auth)
POST   /api/users/login
POST   /api/users/logout
GET    /api/users/me
```

### Custom Endpoints

#### Validate Coupon

```bash
POST /api/coupons/validate
```

**Request Body:**
```json
{
  "code": "SUMMER2025",
  "orderValue": 5000,
  "customerId": "user_123",
  "productIds": ["prod_1", "prod_2"],
  "categoryIds": ["cat_1"]
}
```

**Response:**
```json
{
  "valid": true,
  "discount": 750,
  "coupon": {
    "code": "SUMMER2025",
    "discountType": "percentage",
    "amount": 15
  }
}
```

## Hooks & Business Logic

### Order Creation Hook

Located in `src/collections/Orders.ts`:

- **Auto-generates** order numbers
- **Calculates** totals (subtotal + shipping + tax - discount)
- **Reduces** product stock after order creation
- **Sends** email notifications (when configured)

### Coupon Validation

Located in `src/lib/validateCoupon.ts`:

- **Checks** coupon status and validity dates
- **Validates** minimum order value
- **Verifies** usage limits
- **Applies** product/category restrictions
- **Calculates** final discount amount

## Access Control

### Permission Matrix

| Resource | Admin | Editor | Vendor | Customer |
|----------|-------|--------|--------|----------|
| Users | CRUD | R | R | R(self) |
| Products | CRUD | CRUD | CRU | R |
| Orders | CRUD | R | R | R(self) |
| Coupons | CRUD | CRUD | - | R |
| Business Services | CRUD | R | - | CR(self) |

## Deployment

### Vercel

1. **Push to GitHub**

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Deploy on Vercel**

```bash
npm install -g vercel
vercel
```

3. **Set environment variables** in Vercel dashboard

### Docker

```dockerfile
# Dockerfile included in project
docker build -t zerozero-ecommerce .
docker run -p 3000:3000 zerozero-ecommerce
```

## Development

### Generate TypeScript Types

```bash
npm run generate:types
```

This generates `payload-types.ts` with all collection types.

### Linting

```bash
npm run lint
```

### Build for Production

```bash
npm run build
npm run start
```

## Customization

### Adding a New Collection

1. Create `src/collections/YourCollection.ts`
2. Import and add to `payload.config.ts`
3. Run `npm run generate:types`

### Custom Fields

Add custom fields to any collection:

```typescript
{
  name: 'customField',
  type: 'text',
  required: false,
}
```

### Hooks

Add custom logic with hooks:

```typescript
hooks: {
  beforeChange: [async ({ data }) => {
    // Your logic here
    return data
  }],
  afterChange: [async ({ doc }) => {
    // Your logic here
  }],
}
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [https://github.com/your-org/zerozero-ecommerce/issues](https://github.com/your-org/zerozero-ecommerce/issues)
- Documentation: [Payload CMS Docs](https://payloadcms.com/docs)

## Acknowledgments

- Built with [Payload CMS](https://payloadcms.com)
- Powered by [Next.js](https://nextjs.org)
- Based on the ZEROZERO specification v1.0
