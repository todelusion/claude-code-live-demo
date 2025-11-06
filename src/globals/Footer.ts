import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: {
    group: 'Site',
  },
  fields: [
    {
      name: 'companyInfo',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', admin: { description: '公司名稱' } },
        { name: 'address', type: 'text', admin: { description: '公司地址' } },
        { name: 'phone', type: 'text', admin: { description: '聯絡電話' } },
        { name: 'email', type: 'email', admin: { description: '聯絡信箱' } },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      admin: {
        description: '社群媒體連結',
      },
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'Twitter', value: 'twitter' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'YouTube', value: 'youtube' },
          ],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'footerLinks',
      type: 'array',
      admin: {
        description: '頁尾連結',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      admin: {
        description: '版權聲明',
      },
    },
  ],
  access: {
    read: () => true,
    update: ({ req: { user } }) => ['admin', 'editor'].includes(user?.role || ''),
  },
}
