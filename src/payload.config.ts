import { buildConfig } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

// Collections
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { Categories } from './collections/Categories'
import { Carts } from './collections/Carts'
import { Orders } from './collections/Orders'
import { Coupons } from './collections/Coupons'
import { CouponApplications } from './collections/CouponApplications'
import { ExchangeCenter } from './collections/ExchangeCenter'
import { BusinessServices } from './collections/BusinessServices'
import { Subscriptions } from './collections/Subscriptions'

// Globals
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '- ZEROZERO',
      favicon: '/favicon.ico',
      ogImage: '/og-image.jpg',
    },
  },
  collections: [
    // Admin & Auth
    Users,

    // Content
    Media,

    // Catalog
    Categories,
    Products,

    // Commerce
    Carts,
    Orders,

    // Marketing
    Coupons,

    // Business Modules
    CouponApplications,
    ExchangeCenter,
    BusinessServices,
    Subscriptions,
  ],
  globals: [Header, Footer],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'your-secret-key-here',
  typescript: {
    outputFile: path.resolve(dirname, '../payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || 'mongodb://localhost:27017/zerozero',
  }),
  cors: [
    process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  ].filter(Boolean),
  csrf: [
    process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  ].filter(Boolean),
})
