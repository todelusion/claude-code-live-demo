import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    group: 'Site',
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: '網站 Logo',
      },
    },
    {
      name: 'siteName',
      type: 'text',
      admin: {
        description: '網站名稱',
      },
    },
    {
      name: 'navLinks',
      type: 'array',
      admin: {
        description: '導航連結',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'openInNewTab',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'ctaButton',
      type: 'group',
      admin: {
        description: 'Call-to-Action 按鈕',
      },
      fields: [
        { name: 'text', type: 'text' },
        { name: 'url', type: 'text' },
        { name: 'enabled', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
  access: {
    read: () => true,
    update: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
  },
}
