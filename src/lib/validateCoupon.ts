import type { Payload } from 'payload'

interface ValidateCouponParams {
  code: string
  orderValue: number
  customerId?: string
  productIds?: string[]
  categoryIds?: string[]
}

interface CouponValidationResult {
  valid: boolean
  discount: number
  coupon?: any
  error?: string
}

export async function validateCoupon(
  payload: Payload,
  params: ValidateCouponParams
): Promise<CouponValidationResult> {
  const { code, orderValue, customerId, productIds, categoryIds } = params

  try {
    // Find the coupon
    const couponResult = await payload.find({
      collection: 'coupons',
      where: {
        code: {
          equals: code.toUpperCase(),
        },
      },
      limit: 1,
    })

    if (!couponResult.docs.length) {
      return {
        valid: false,
        discount: 0,
        error: 'Coupon not found',
      }
    }

    const coupon = couponResult.docs[0]

    // Check if coupon is active
    if (coupon.status !== 'active') {
      return {
        valid: false,
        discount: 0,
        error: 'Coupon is not active',
      }
    }

    // Check validity dates
    const now = new Date()
    const validFrom = new Date(coupon.validFrom)
    const validTo = new Date(coupon.validTo)

    if (now < validFrom || now > validTo) {
      return {
        valid: false,
        discount: 0,
        error: 'Coupon has expired or is not yet valid',
      }
    }

    // Check minimum order value
    if (orderValue < (coupon.minOrderValue || 0)) {
      return {
        valid: false,
        discount: 0,
        error: `Minimum order value of ${coupon.minOrderValue} required`,
      }
    }

    // Check usage limit
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return {
        valid: false,
        discount: 0,
        error: 'Coupon usage limit reached',
      }
    }

    // Check applicable products
    if (
      coupon.applicableProducts &&
      coupon.applicableProducts.length > 0 &&
      productIds &&
      productIds.length > 0
    ) {
      const applicableProductIds = coupon.applicableProducts.map((p: any) =>
        typeof p === 'string' ? p : p.id
      )

      const hasApplicableProduct = productIds.some((id) =>
        applicableProductIds.includes(id)
      )

      if (!hasApplicableProduct) {
        return {
          valid: false,
          discount: 0,
          error: 'Coupon not applicable to selected products',
        }
      }
    }

    // Check applicable categories
    if (
      coupon.applicableCategories &&
      coupon.applicableCategories.length > 0 &&
      categoryIds &&
      categoryIds.length > 0
    ) {
      const applicableCategoryIds = coupon.applicableCategories.map((c: any) =>
        typeof c === 'string' ? c : c.id
      )

      const hasApplicableCategory = categoryIds.some((id) =>
        applicableCategoryIds.includes(id)
      )

      if (!hasApplicableCategory) {
        return {
          valid: false,
          discount: 0,
          error: 'Coupon not applicable to selected categories',
        }
      }
    }

    // Calculate discount
    let discount = 0

    if (coupon.discountType === 'percentage') {
      discount = (orderValue * coupon.amount) / 100

      // Apply max discount if specified
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount
      }
    } else if (coupon.discountType === 'fixed') {
      discount = coupon.amount
    } else if (coupon.discountType === 'free_shipping') {
      // Free shipping - would need shipping cost passed in
      discount = 0 // This would be calculated based on shipping cost
    }

    // Ensure discount doesn't exceed order value
    discount = Math.min(discount, orderValue)

    return {
      valid: true,
      discount,
      coupon,
    }
  } catch (error) {
    console.error('Error validating coupon:', error)
    return {
      valid: false,
      discount: 0,
      error: 'Error validating coupon',
    }
  }
}
