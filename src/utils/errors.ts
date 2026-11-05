/**
 * Extracts human-readable error messages from server responses.
 * When backend endpoints return text format or JSON error responses,
 * this function prioritizes the direct text string returned by the server.
 */
export function extractErrorMessage(err: any, fallback = "An unexpected error occurred"): string {
  if (!err) return fallback;

  const data = err.response?.data;

  // 1. If response data is a string (e.g. "password can't be null" or JSON string)
  if (typeof data === "string" && data.trim()) {
    try {
      const parsed = JSON.parse(data);
      if (typeof parsed === "string") return parsed;
      if (parsed?.message && typeof parsed.message === "string") return parsed.message;
      if (parsed?.error && typeof parsed.error === "string") return parsed.error;
    } catch {
      // Plain text response from server
      return data;
    }
    return data;
  }

  // 2. If response data is an object
  if (data && typeof data === "object") {
    if (typeof data.message === "string") return data.message;
    if (typeof data.error === "string") return data.error;
    if (typeof data.body === "string") return data.body;
    if (typeof data.body?.message === "string") return data.body.message;
    if (typeof data.body?.error === "string") return data.body.error;
  }

  // 3. Fallback to axios error message
  if (typeof err.message === "string" && err.message) {
    if (err.code === "ERR_NETWORK") {
      return "Unable to reach server. Please check your connection.";
    }
    return err.message;
  }

  return fallback;
}
