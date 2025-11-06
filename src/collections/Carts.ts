import type { CollectionConfig } from 'payload'

export const Carts: CollectionConfig = {
  slug: 'carts',
  admin: {
    group: 'Commerce',
  },
  fields: [
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: '若為空，則為訪客購物車',
      },
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
        },
        {
          name: 'variant',
          type: 'text',
          admin: {
            description: 'JSON string of selected variant options',
          },
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          admin: {
            description: '商品當下的價格（快照）',
          },
        },
      ],
    },
    {
      name: 'subtotal',
      type: 'number',
      admin: {
        disabled: true,
        description: '小計（未扣除折扣）',
      },
    },
    {
      name: 'couponCode',
      type: 'text',
      admin: {
        description: '使用的優惠券代碼',
      },
    },
    {
      name: 'discount',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '折扣金額',
      },
    },
    {
      name: 'total',
      type: 'number',
      admin: {
        disabled: true,
        description: '總計（扣除折扣後）',
      },
    },
    {
      name: 'expiresAt',
      type: 'date',
      admin: {
        description: '購物車過期時間（30 天未活動自動刪除）',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data }) => {
        // Calculate subtotal & total
        const subtotal = data.items?.reduce((sum: number, item: any) => {
          return sum + (item.price * item.quantity)
        }, 0) || 0

        const total = subtotal - (data.discount || 0)

        data.subtotal = subtotal
        data.total = Math.max(0, total) // Ensure total is never negative

        // Set expiration date if not set (30 days from now)
        if (!data.expiresAt) {
          const expirationDate = new Date()
          expirationDate.setDate(expirationDate.getDate() + 30)
          data.expiresAt = expirationDate.toISOString()
        }

        return data
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      // Admin can read all carts
      if (user?.role === 'admin') return true

      // Users can only read their own carts
      if (user) {
        return {
          customer: {
            equals: user.id,
          },
        }
      }

      // Guest carts - would need session handling
      return false
    },
    create: () => true, // Anyone can create a cart
    update: ({ req: { user } }) => {
      if (user?.role === 'admin') return true

      if (user) {
        return {
          customer: {
            equals: user.id,
          },
        }
      }

      return false
    },
    delete: ({ req: { user } }) => {
      if (user?.role === 'admin') return true

      if (user) {
        return {
          customer: {
            equals: user.id,
          },
        }
      }

      return false
    },
  },
}
