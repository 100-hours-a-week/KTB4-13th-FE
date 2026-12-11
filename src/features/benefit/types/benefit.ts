export type CouponType = "NONE" | "FIXED_AMOUNT" | "PERCENT_RATE";
export type OwnedCouponStatus = "ISSUED" | "USED";

export interface Coupon {
  discount: number;
  expiredAt: string;
  id: number;
  minOrderAmount: number;
  name: string;
  type: CouponType;
}

export interface OwnedCoupon {
  /** Source coupon ID (`coupon.id`). Missing until the backend ships the field. */
  couponId?: number;
  discount: number;
  expiredAt: string;
  /** Owned coupon ID (`owned_coupon.id`), sent as `useOwnedCouponId` on payment. */
  id: number;
  /** Maximum discount of a percent-rate coupon. `null` or missing means no cap. */
  maxDiscountAmount?: number | null;
  maxUseCount: number;
  minOrderAmount: number;
  name: string;
  state: OwnedCouponStatus;
  type: CouponType;
  usedCount: number;
}

export type PointType = "PAYMENT" | "REVIEW";

export interface PointHistory {
  amount: number;
  createdAt: string;
  id: number;
  referenceId: number;
  type: PointType;
  userId: number;
}

export interface PointSummary {
  balance: number;
  histories: PointHistory[];
}
