function isRetryableError(error: unknown): boolean {
  if (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error
  ) {
    const statusCode = error.statusCode;

    return [500, 502, 503, 504].includes(
      Number(statusCode)
    );
  }

  return false;
}

function getRetryDelay(error: unknown, attempt: number): number {
  const fallbackDelay = 1000 * 2 ** (attempt - 1);

  if (
    typeof error === "object" &&
    error !== null &&
    "headers" in error
  ) {
    const headers = error.headers;

    if (headers instanceof Headers) {
      const retryAfter = headers.get("retry-after");

      if (retryAfter) {
        const seconds = Number(retryAfter);

        if (Number.isFinite(seconds)) {
          return Math.min(seconds * 1000, 30_000);
        }
      }
    }
  }

  return fallbackDelay;
}

export async function retry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (!isRetryableError(error) || attempt === maxAttempts) {
        throw error;
      }

      const delay = getRetryDelay(error, attempt);

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}