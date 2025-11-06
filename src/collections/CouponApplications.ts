import type { CollectionConfig } from 'payload'

export const CouponApplications: CollectionConfig = {
  slug: 'coupon-applications',
  admin: {
    group: 'Business',
    defaultColumns: ['applicationNumber', 'applicant', 'status', 'createdAt'],
  },
  fields: [
    {
      name: 'applicationNumber',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        disabled: true,
        description: '自動生成的申請編號',
      },
    },
    {
      name: 'applicant',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        description: '申請人',
      },
    },
    {
      name: 'couponType',
      type: 'select',
      options: [
        { label: 'Discount Coupon', value: 'discount' },
        { label: 'Gift Coupon', value: 'gift' },
        { label: 'Activity Coupon', value: 'activity' },
      ],
      required: true,
    },
    {
      name: 'quantity',
      type: 'number',
      required: true,
      min: 1,
      admin: {
        description: '申請數量',
      },
    },
    {
      name: 'reason',
      type: 'textarea',
      required: true,
      admin: {
        description: '申請理由',
      },
    },
    {
      name: 'attachment',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: '相關附件',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      defaultValue: 'pending',
    },
    {
      name: 'reviewedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: '審核人員',
      },
    },
    {
      name: 'reviewNote',
      type: 'textarea',
      admin: {
        description: '審核備註',
      },
    },
    {
      name: 'issuedCoupons',
      type: 'relationship',
      relationTo: 'coupons',
      hasMany: true,
      admin: {
        description: '核准後產生的優惠券',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // Generate application number on create
        if (operation === 'create') {
          const latest = await req.payload.find({
            collection: 'coupon-applications',
            sort: '-createdAt',
            limit: 1,
          })

          const latestNum = latest.docs[0]?.applicationNumber?.replace('CAPPL-', '') || '0'
          const newNum = String(parseInt(latestNum) + 1).padStart(5, '0')
          data.applicationNumber = `CAPPL-${newNum}`
        }

        return data
      },
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true

      // Applicants can only see their own applications
      if (user) {
        return {
          applicant: {
            equals: user.id,
          },
        }
      }

      return false
    },
    create: ({ req: { user } }) => !!user, // Any logged-in user can create
    update: ({ req: { user } }) => user?.role === 'admin', // Only admin can update (approve/reject)
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
}
