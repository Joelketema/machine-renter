import { AxiosInstance, AxiosResponse } from "axios";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { TOKEN_KEY, USER_KEY, BASE_URL } from "@/const";

function isMobileConfirmationResponse(status?: number, data?: any): boolean {
  if (status === 420) return true;
  if (!data) return false;

  let parsed = data;
  if (typeof data === "string") {
    try {
      parsed = JSON.parse(data);
    } catch {}
  }

  if (parsed && typeof parsed === "object") {
    return (
      parsed.code === 420 ||
      parsed.code === "420" ||
      parsed.message === "MOBILE_CONFIRMATION" ||
      parsed.status === 420
    );
  }

  return false;
}

function handleMobileConfirmation(data: any, config?: any) {
  let mobile = "";

  let parsed = data;
  if (typeof data === "string") {
    try {
      parsed = JSON.parse(data);
    } catch {}
  }

  if (parsed && typeof parsed === "object" && parsed.mobile) {
    mobile = String(parsed.mobile);
  } else if (config?.data) {
    try {
      const parsedBody =
        typeof config.data === "string" ? JSON.parse(config.data) : config.data;
      if (parsedBody?.mobile) {
        mobile = String(parsedBody.mobile);
      }
    } catch {}
  }

  if (mobile) {
    localStorage.setItem("zmachineRenter_tempMobile", mobile);
  }

  const currentPath = window.location.pathname;
  if (!currentPath.includes("/confirm-mobile")) {
    toast.info("Mobile verification required. Please verify your phone number.");
    const targetUrl = mobile
      ? `/confirm-mobile?mobile=${encodeURIComponent(mobile)}`
      : "/confirm-mobile";
    window.location.href = targetUrl;
  }
}

export const apiInterceptors = (
  apiClient: AxiosInstance,
  withCredentials: boolean
) => {
  apiClient.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem(TOKEN_KEY);
      const requestId = uuidv4();

      const isFormData =
        typeof FormData !== "undefined" && config.data instanceof FormData;

      // Ensure headers object exists
      config.headers = (config.headers || {}) as any;

      // Only set application/json if Content-Type wasn't explicitly provided (e.g. application/x-www-form-urlencoded)
      if (!isFormData && !config.headers["Content-Type"]) {
        config.headers["Content-Type"] = "application/json";
      }

      config.headers["X-api-key"] = "1234567";
      config.headers["X-REQUEST-ID"] = requestId;
      config.headers["X-api-client-id"] = "2";
      config.headers["Accept-Language"] =
        localStorage.getItem("appLang") || "am";

      if (withCredentials && token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (err) => Promise.reject(err)
  );

  apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
      // Intercept code 420 {"code":420,"message":"MOBILE_CONFIRMATION","t":"OWNER"}
      if (isMobileConfirmationResponse(response.status, response.data)) {
        handleMobileConfirmation(response.data, response.config);
      }
      return response;
    },
    (error) => {
      const status = error.response?.status;
      const data = error.response?.data;

      // Intercept code 420 in error responses as well
      if (isMobileConfirmationResponse(status, data)) {
        handleMobileConfirmation(data, error.config);
        return Promise.reject(error);
      }

      // 401 Unauthorized handling
      if (status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        const currentPath = window.location.pathname;
        const isAuthRoute =
          currentPath.includes("/login") ||
          currentPath.includes("/register") ||
          currentPath.includes("/confirm-mobile") ||
          currentPath.includes("/verify-email");

        if (!isAuthRoute) {
          toast.error("Session expired. Please sign in again.");
          window.location.href = `${BASE_URL}/login`;
        }
      }

      // Detect network failure
      const isNetworkError =
        error.code === "ERR_NETWORK" ||
        error.code === "ECONNABORTED" ||
        error.code === "ERR_CONNECTION_TIMED_OUT" ||
        !error.response;

      if (isNetworkError && !window.navigator.onLine) {
        toast.error("Network disconnected. Please check your internet connection.");
      }

      return Promise.reject(error);
    }
  );
};
