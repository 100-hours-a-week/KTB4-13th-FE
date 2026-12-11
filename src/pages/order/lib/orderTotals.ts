import type { OwnedCoupon } from "@/features/benefit/types/benefit";
import type { OrderItemViewModel } from "@/features/order/types/order";

export interface OrderTotals {
  couponDiscount: number;
  pointDiscount: number;
  shippingFee: number;
  subtotal: number;
  total: number;
}

export function getCouponDiscount(coupon: OwnedCoupon | null, subtotal: number) {
  if (coupon?.type === "FIXED_AMOUNT") return coupon.discount;
  // 정률 할인액의 1원 미만은 버린다. 할인율(소수 둘째 자리)을 정수로 바꿔 곱해 부동소수점 오차로 1원이 덜 빠지지 않게 한다.
  // 최대 할인 금액이 있으면 그 금액을 넘지 않는다.
  if (coupon?.type === "PERCENT_RATE") {
    const rateDiscount = Math.floor((subtotal * Math.round(coupon.discount * 100)) / 100);
    return coupon.maxDiscountAmount == null ? rateDiscount : Math.min(rateDiscount, coupon.maxDiscountAmount);
  }
  return 0;
}

export function isUsableCoupon(coupon: OwnedCoupon, subtotal: number) {
  return coupon.state === "ISSUED" &&
    new Date(coupon.expiredAt).getTime() > Date.now() &&
    subtotal >= coupon.minOrderAmount &&
    getCouponDiscount(coupon, subtotal) <= subtotal;
}

export function calculateOrderTotals(
  items: OrderItemViewModel[],
  couponDiscount = 0,
  pointDiscount = 0,
): OrderTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + item.discountedPrice * item.quantity,
    0,
  );
  // Backend main currently has no shipping-fee field or policy in the order total.
  const shippingFee = 0;

  return {
    couponDiscount,
    pointDiscount,
    shippingFee,
    subtotal,
    total: Math.max(0, subtotal + shippingFee - couponDiscount - pointDiscount),
  };
}

export function formatWon(value: number) {
  return `${new Intl.NumberFormat("ko-KR").format(value)}원`;
}
