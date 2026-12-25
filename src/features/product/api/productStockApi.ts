import { parseApiResponse } from "@/common/api/apiResponse";
import { fetchPublic } from "@/common/api/httpClient";

// Returns null when the stock is unknown; adding to the cart still checks the real stock on the server.
export async function fetchProductStock(
  productId: number,
  signal?: AbortSignal,
): Promise<number | null> {
  try {
    const result = await parseApiResponse(
      await fetchPublic(`/api/v1/products/${productId}/stock`, { signal }),
    );

    if (
      !result.ok ||
      typeof result.data !== "object" ||
      result.data === null ||
      !("stockQuantity" in result.data) ||
      typeof result.data.stockQuantity !== "number"
    ) {
      return null;
    }

    return result.data.stockQuantity;
  } catch {
    return null;
  }
}
