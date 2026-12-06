import { parseApiResponse } from "@/common/api/apiResponse";
import { fetchWithAuth } from "@/features/auth/lib/httpClient";

interface CreatePaymentRequest {
  orderKey: string;
  useOwnedCouponId: number | null;
  usePoint: number;
  requestKey: string;
}

type PaymentResult<T = { ok: true }> =
  | T
  | { code?: string; message: string | null; ok: false };

function failureMessage(error: { message: string } | null) {
  return error?.message?.trim() || null;
}

export async function createPayment(
  request: CreatePaymentRequest,
): Promise<PaymentResult<{ ok: true; pgOrderId: string }>> {
  try {
    const result = await parseApiResponse(
      await fetchWithAuth("/api/v1/payments", {
        body: JSON.stringify({
          orderKey: request.orderKey,
          ...(request.useOwnedCouponId !== null
            ? { useOwnedCouponId: request.useOwnedCouponId }
            : {}),
          usePoint: request.usePoint,
        }),
        headers: { "Content-Type": "application/json", "Idempotency-Key": request.requestKey },
        method: "POST",
      }),
    );
    if (!result.ok) return { code: result.error?.code, message: failureMessage(result.error), ok: false };
    if (
      typeof result.data !== "object" ||
      result.data === null ||
      !Number.isSafeInteger(Reflect.get(result.data, "paymentId"))
    ) {
      return { message: null, ok: false };
    }
    const pgOrderId: unknown = Reflect.get(result.data, "pgOrderId");
    if (typeof pgOrderId !== "string" || !pgOrderId) {
      return { message: null, ok: false };
    }
    return { ok: true, pgOrderId };
  } catch {
    return { message: null, ok: false };
  }
}

export async function confirmPayment(
  pgOrderId: string,
  paymentKey: string,
  amount: number,
): Promise<PaymentResult> {
  const params = new URLSearchParams({ amount: String(amount), orderKey: pgOrderId, paymentKey });
  try {
    const result = await parseApiResponse(
      await fetchWithAuth(`/api/v1/payments/callback/success?${params.toString()}`, {
        method: "POST",
      }),
    );
    return result.ok
      ? { ok: true }
      : { code: result.error?.code, message: failureMessage(result.error), ok: false };
  } catch {
    return { message: null, ok: false };
  }
}

export async function reportPaymentFailure(
  pgOrderId: string,
  code: string,
  message: string,
): Promise<PaymentResult> {
  const params = new URLSearchParams({ code, message, orderKey: pgOrderId });
  try {
    const result = await parseApiResponse(
      await fetchWithAuth(`/api/v1/payments/callback/fail?${params.toString()}`, {
        method: "POST",
      }),
    );
    return result.ok
      ? { ok: true }
      : { message: failureMessage(result.error), ok: false };
  } catch {
    return { message: null, ok: false };
  }
}
