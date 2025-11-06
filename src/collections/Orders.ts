import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    group: 'Commerce',
    defaultColumns: ['orderNumber', 'customer', 'total', 'status', 'createdAt'],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        disabled: true,
        description: '自動生成的訂單編號',
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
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
          name: 'price',
          type: 'number',
          required: true,
          admin: {
            description: '購買時的價格（快照）',
          },
        },
        {
          name: 'variant',
          type: 'text',
          admin: {
            description: 'JSON string of variant details',
          },
        },
      ],
      required: true,
    },
    {
      name: 'shippingAddress',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'address', type: 'text', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'state', type: 'text' },
        { name: 'zipCode', type: 'text', required: true },
      ],
    },
    {
      name: 'billingAddress',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'address', type: 'text', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'zipCode', type: 'text', required: true },
      ],
    },
    {
      name: 'subtotal',
      type: 'number',
      admin: {
        disabled: true,
        description: '商品小計',
      },
    },
    {
      name: 'shippingCost',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '運費',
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
      name: 'tax',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '稅金',
      },
    },
    {
      name: 'total',
      type: 'number',
      admin: {
        disabled: true,
        description: '訂單總額',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'Shipped', value: 'shipped' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Refunded', value: 'refunded' },
      ],
      defaultValue: 'pending',
      required: true,
    },
    {
      name: 'paymentMethod',
      type: 'select',
      options: [
        { label: 'Credit Card', value: 'credit_card' },
        { label: 'PayPal', value: 'paypal' },
        { label: 'Bank Transfer', value: 'bank_transfer' },
        { label: 'Cash on Delivery', value: 'cod' },
      ],
      required: true,
    },
    {
      name: 'transactionId',
      type: 'text',
      admin: {
        description: 'Stripe Transaction ID 或第三方支付 ID',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: '訂單備註',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Generate order number on create
        if (operation === 'create') {
          const latestOrder = await req.payload.find({
            collection: 'orders',
            sort: '-createdAt',
            limit: 1,
          })

          const latestNum = latestOrder.docs[0]?.orderNumber?.replace('ORD-', '') || '0'
          const newNum = String(parseInt(latestNum) + 1).padStart(6, '0')
          data.orderNumber = `ORD-${newNum}`
        }

        // Calculate totals
        const subtotal = data.items?.reduce((sum: number, item: any) => {
          return sum + (item.price * item.quantity)
        }, 0) || 0

        data.subtotal = subtotal
        data.total = subtotal + (data.shippingCost || 0) + (data.tax || 0) - (data.discount || 0)

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        // After order creation, reduce product stock
        if (operation === 'create' && doc.items) {
          for (const item of doc.items) {
            try {
              const product = await req.payload.findByID({
                collection: 'products',
                id: typeof item.product === 'string' ? item.product : item.product.id,
              })

              if (product && product.stock >= item.quantity) {
                await req.payload.update({
                  collection: 'products',
                  id: product.id,
                  data: {
                    stock: product.stock - item.quantity,
                  },
                })
              }
            } catch (error) {
              console.error(`Error updating stock for product ${item.product}:`, error)
            }
          }
        }

        // Send notification email when status changes
        if (operation === 'update' && doc.status === 'delivered') {
          console.log(`Order ${doc.orderNumber} has been delivered. Email notification should be sent.`)
          // TODO: Implement email notification
        }
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true

      // Customers can only see their own orders
      if (user) {
        return {
          customer: {
            equals: user.id,
          },
        }
      }

      return false
    },
    create: () => true, // Anyone can create an order (checkout)
    update: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
