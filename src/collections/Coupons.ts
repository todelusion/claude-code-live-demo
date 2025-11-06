import type { CollectionConfig } from 'payload'

export const Coupons: CollectionConfig = {
  slug: 'coupons',
  admin: {
    group: 'Marketing',
    defaultColumns: ['code', 'discountType', 'amount', 'status', 'validFrom', 'validTo'],
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: '優惠券代碼（大寫）',
      },
    },
    {
      name: 'discountType',
      type: 'select',
      options: [
        { label: 'Percentage', value: 'percentage' },
        { label: 'Fixed Amount', value: 'fixed' },
        { label: 'Free Shipping', value: 'free_shipping' },
      ],
      required: true,
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        description: '折扣比例(%)或固定金額',
      },
    },
    {
      name: 'maxDiscount',
      type: 'number',
      admin: {
        description: '最大折扣金額（可選，用於百分比折扣）',
      },
    },
    {
      name: 'minOrderValue',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '最低消費金額',
      },
    },
    {
      name: 'validFrom',
      type: 'date',
      required: true,
      admin: {
        description: '有效期開始日期',
      },
    },
    {
      name: 'validTo',
      type: 'date',
      required: true,
      admin: {
        description: '有效期結束日期',
      },
    },
    {
      name: 'usageLimit',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: '限用次數（0 = 無限制）',
      },
    },
    {
      name: 'usedCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        disabled: true,
        description: '已使用次數',
      },
    },
    {
      name: 'applicableProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: {
        description: '適用商品（若為空，則對所有商品適用）',
      },
    },
    {
      name: 'applicableCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        description: '適用分類',
      },
    },
    {
      name: 'applicableMembers',
      type: 'select',
      options: [
        { label: 'All', value: 'all' },
        { label: 'VIP Only', value: 'vip' },
        { label: 'Standard Only', value: 'standard' },
      ],
      defaultValue: 'all',
      admin: {
        description: '適用會員類型',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Expired', value: 'expired' },
      ],
      defaultValue: 'active',
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: '優惠券說明',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        // Convert code to uppercase
        if (data.code) {
          data.code = data.code.toUpperCase()
        }

        // Validate dates
        if (data.validFrom && data.validTo) {
          const fromDate = new Date(data.validFrom)
          const toDate = new Date(data.validTo)

          if (fromDate > toDate) {
            throw new Error('Valid From date must be before Valid To date')
          }
        }

        // Auto-update status based on dates
        if (data.validTo) {
          const now = new Date()
          const expiryDate = new Date(data.validTo)

          if (now > expiryDate && data.status === 'active') {
            data.status = 'expired'
          }
        }

        return data
      },
    ],
  },
  access: {
    read: () => true, // Anyone can read coupons (for validation)
    create: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
    update: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
