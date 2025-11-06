import type { CollectionConfig } from 'payload'

export const BusinessServices: CollectionConfig = {
  slug: 'business-services',
  admin: {
    group: 'Business',
    defaultColumns: ['serviceNumber', 'serviceType', 'customer', 'status'],
  },
  fields: [
    {
      name: 'serviceNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        disabled: true,
        description: '自動生成的服務編號',
      },
    },
    {
      name: 'serviceType',
      type: 'select',
      options: [
        { label: 'Disk Destruction', value: 'disk_destroy' },
        { label: 'Document Destruction', value: 'doc_destroy' },
        { label: 'Food Clearance', value: 'food_clear' },
        { label: 'Sludge Treatment', value: 'sludge' },
        { label: 'Wood Clearance', value: 'wood_clear' },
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
      name: 'itemDetails',
      type: 'textarea',
      required: true,
      admin: {
        description: '服務項目詳細描述',
      },
    },
    {
      name: 'quantity',
      type: 'text',
      admin: {
        description: '數量與單位',
      },
    },
    {
      name: 'attachment',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: '相關附件（照片、文件等）',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Applied', value: 'applied' },
        { label: 'Initial Review', value: 'initial_review' },
        { label: 'Field Inspection', value: 'field_inspect' },
        { label: 'Approved', value: 'approved' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Completed', value: 'completed' },
        { label: 'Rejected', value: 'rejected' },
      ],
      defaultValue: 'applied',
    },
    {
      name: 'timeline',
      type: 'array',
      admin: {
        description: '進度追蹤',
      },
      fields: [
        { name: 'date', type: 'date', required: true },
        {
          name: 'statusUpdate',
          type: 'select',
          options: [
            { label: 'Applied', value: 'applied' },
            { label: 'Review', value: 'review' },
            { label: 'Inspection', value: 'inspection' },
            { label: 'In Progress', value: 'in_progress' },
            { label: 'Completed', value: 'completed' },
          ],
          required: true,
        },
        { name: 'note', type: 'textarea' },
        { name: 'updatedBy', type: 'relationship', relationTo: 'users' },
      ],
    },
    {
      name: 'estimatedCost',
      type: 'number',
      admin: {
        description: '預估費用',
      },
    },
    {
      name: 'actualCost',
      type: 'number',
      admin: {
        description: '實際費用',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Generate service number on create
        if (operation === 'create') {
          const latest = await req.payload.find({
            collection: 'business-services',
            sort: '-createdAt',
            limit: 1,
          })

          const latestNum = latest.docs[0]?.serviceNumber?.replace('SVC-', '') || '0'
          const newNum = String(parseInt(latestNum) + 1).padStart(6, '0')
          data.serviceNumber = `SVC-${newNum}`
        }

        return data
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      if (['admin', 'editor'].includes(user?.role || '')) return true

      // Customers can only see their own services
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
