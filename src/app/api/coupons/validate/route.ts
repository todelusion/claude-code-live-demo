import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/getPayload'
import { validateCoupon } from '@/lib/validateCoupon'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, orderValue, customerId, productIds, categoryIds } = body

    // Validate required fields
    if (!code || typeof orderValue !== 'number') {
      return NextResponse.json(
        { error: 'Missing required fields: code and orderValue' },
        { status: 400 }
      )
    }

    const payload = await getPayload()

    const result = await validateCoupon(payload, {
      code,
      orderValue,
      customerId,
      productIds,
      categoryIds,
    })

    if (!result.valid) {
      return NextResponse.json(
        {
          valid: false,
          error: result.error,
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      valid: true,
      discount: result.discount,
      coupon: {
        code: result.coupon.code,
        discountType: result.coupon.discountType,
        amount: result.coupon.amount,
      },
    })
  } catch (error) {
    console.error('Error in coupon validation endpoint:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
