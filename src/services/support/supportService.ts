import { apiClient } from "@/services/api/apiClient";

export const SUPPORT_CATEGORIES = [
  "General",
  "Technical",
  "Account",
  "Machine",
  "Payment",
  "Other",
] as const;

export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number];

export interface SendSupportMessagePayload {
  message: string;
  category: string;
}

export const supportService = {
  // POST /support/message/send (application/json)
  sendMessage: async (payload: SendSupportMessagePayload): Promise<any> => {
    const response = await apiClient<SendSupportMessagePayload, any>(
      {
        method: "POST",
        url: "support/message/send",
        data: {
          message: payload.message.trim(),
          category: payload.category,
        },
        headers: { "Content-Type": "application/json" },
      },
      true
    );
    return response.data;
  },
};
