import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'sku', 'price', 'stock', 'isActive'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'sku',
      type: 'text',
      unique: true,
      index: true,
      required: true,
      admin: {
        description: 'Stock Keeping Unit - 商品唯一識別碼',
      },
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        description: 'SEO-friendly URL slug',
      },
    },
    {
      name: 'description',
      type: 'richText',
      editor: lexicalEditor(),
      localized: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: false,
      required: true,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        description: '商品售價',
      },
    },
    {
      name: 'compareAtPrice',
      type: 'number',
      admin: {
        description: '原價（用於顯示折扣）',
      },
    },
    {
      name: 'stock',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: {
        description: '庫存數量',
      },
    },
    {
      name: 'variants',
      type: 'array',
      admin: {
        description: '商品變體（如尺寸、顏色等）',
      },
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Size', value: 'size' },
            { label: 'Color', value: 'color' },
            { label: 'Material', value: 'material' },
          ],
          required: true,
        },
        {
          name: 'value',
          type: 'text',
          required: true,
        },
        {
          name: 'priceModifier',
          type: 'number',
          defaultValue: 0,
          admin: {
            description: '價格調整（正數為加價，負數為減價）',
          },
        },
        {
          name: 'stock',
          type: 'number',
          admin: {
            description: '此變體的庫存（留空則使用主商品庫存）',
          },
        },
      ],
    },
    {
      name: 'images',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'alt',
          type: 'text',
          admin: {
            description: 'Alt text for SEO',
          },
        },
      ],
    },
    {
      name: 'tags',
      type: 'array',
      admin: {
        description: '商品標籤',
      },
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    {
      name: 'seoTitle',
      type: 'text',
      maxLength: 60,
      admin: {
        description: 'SEO Title (max 60 characters)',
      },
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      maxLength: 160,
      admin: {
        description: 'SEO Description (max 160 characters)',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: '是否在前台顯示',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        // Auto-generate slug if not provided
        if (!data.slug && data.name) {
          data.slug = data.name
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
        }

        // Validate stock
        if (data.stock < 0) {
          throw new Error('Stock cannot be negative')
        }

        return data
      },
    ],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => ['admin', 'editor', 'vendor'].includes(user?.role || ''),
    update: ({ req: { user } }) => ['admin', 'editor', 'vendor'].includes(user?.role || ''),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
