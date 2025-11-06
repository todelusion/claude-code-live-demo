import type { CollectionConfig } from 'payload'

export const Subscriptions: CollectionConfig = {
  slug: 'subscriptions',
  admin: {
    group: 'Business',
    defaultColumns: ['subscriptionNumber', 'customer', 'serviceType', 'status'],
  },
  fields: [
    {
      name: 'subscriptionNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        disabled: true,
        description: '自動生成的訂閱編號',
      },
    },
    {
      name: 'serviceType',
      type: 'select',
      options: [
        { label: 'Monthly Service', value: 'monthly' },
        { label: 'Quarterly Service', value: 'quarterly' },
        { label: 'Annual Service', value: 'annual' },
      ],
      required: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
      ],
    },
    {
      name: 'source',
      type: 'select',
      options: [
        { label: 'Website', value: 'website' },
        { label: 'Referral', value: 'referral' },
        { label: 'Advertisement', value: 'advertisement' },
        { label: 'Direct Sales', value: 'direct_sales' },
      ],
      admin: {
        description: '訂閱來源',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'pending',
    },
    {
      name: 'startDate',
      type: 'date',
      admin: {
        description: '訂閱開始日期',
      },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: {
        description: '訂閱結束日期',
      },
    },
    {
      name: 'price',
      type: 'number',
      admin: {
        description: '訂閱價格',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      admin: {
        description: '備註',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Generate subscription number on create
        if (operation === 'create') {
          const latest = await req.payload.find({
            collection: 'subscriptions',
            sort: '-createdAt',
            limit: 1,
          })

          const latestNum = latest.docs[0]?.subscriptionNumber?.replace('SUB-', '') || '0'
          const newNum = String(parseInt(latestNum) + 1).padStart(6, '0')
          data.subscriptionNumber = `SUB-${newNum}`
        }

        return data
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      if (['admin', 'editor'].includes(user?.role || '')) return true

      // Customers can only see their own subscriptions
      if (user) {
        return {
          customer: {
            equals: user.id,
          },
        }
      }

      return false
    },
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
