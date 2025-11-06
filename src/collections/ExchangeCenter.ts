import type { CollectionConfig } from 'payload'

export const ExchangeCenter: CollectionConfig = {
  slug: 'exchange-center',
  admin: {
    group: 'Business',
  },
  fields: [
    {
      name: 'vendor',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        description: '票券廠商',
      },
    },
    {
      name: 'couponGroup',
      type: 'text',
      required: true,
      admin: {
        description: '票券組名稱',
      },
    },
    {
      name: 'coupons',
      type: 'relationship',
      relationTo: 'coupons',
      hasMany: true,
      required: true,
      admin: {
        description: '可用於兌換的優惠券',
      },
    },
    {
      name: 'exchangeableProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: {
        description: '可兌換的商品',
      },
    },
    {
      name: 'exchangeableGifts',
      type: 'array',
      admin: {
        description: '可兌換的贈品',
      },
      fields: [
        { name: 'giftName', type: 'text', required: true },
        { name: 'giftImage', type: 'upload', relationTo: 'media' },
        { name: 'giftQuantity', type: 'number', defaultValue: 0 },
        { name: 'pointsRequired', type: 'number', required: true },
      ],
    },
    {
      name: 'banner',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: '兌換中心首頁 Banner',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: '兌換中心說明',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
  access: {
    read: () => true,
    create: ({ req: { user } }) => ['admin', 'vendor'].includes(user?.role || ''),
    update: ({ req: { user } }) => ['admin', 'vendor'].includes(user?.role || ''),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
