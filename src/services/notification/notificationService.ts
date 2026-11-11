import { apiClient } from "@/services/api/apiClient";
import { AppNotification } from "@/types/notification";

const toList = (data: any): AppNotification[] =>
  Array.isArray(data) ? data : Array.isArray(data?.result) ? data.result : Array.isArray(data?.content) ? data.content : [];

export const notificationService = {
  // POST /notification/list (newest first)
  getNotifications: async (pageSize = 20): Promise<AppNotification[]> => {
    const res = await apiClient<any, any>(
      {
        method: "POST",
        url: "notification/list",
        data: { pageNumber: 0, pageSize, sortBy: "id", sortDirection: "DESC" },
      },
      true
    );
    return toList(res.data);
  },

  // GET /notification/count/unseen -> number
  getUnseenCount: async (): Promise<number> => {
    const res = await apiClient<null, any>({ method: "GET", url: "notification/count/unseen" }, true);
    const raw = res.data;
    const n = Number(typeof raw === "object" && raw !== null ? raw.count ?? raw.result ?? raw.total : raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },
};
