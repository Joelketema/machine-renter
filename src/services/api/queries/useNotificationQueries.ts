import { useQuery } from "@tanstack/react-query";
import { notificationService } from "@/services/notification/notificationService";

export const NOTIFICATION_KEYS = {
  all: ["notification"] as const,
  list: ["notification", "list"] as const,
  unseen: ["notification", "unseen-count"] as const,
};

/** Polled so the bell badge stays current. */
export const useUnseenNotificationCount = () =>
  useQuery({
    queryKey: NOTIFICATION_KEYS.unseen,
    queryFn: notificationService.getUnseenCount,
    refetchInterval: 1000 * 60,
    refetchOnWindowFocus: true,
    staleTime: 1000 * 30,
  });

/** Loaded when the bell is opened. */
export const useNotifications = (enabled: boolean) =>
  useQuery({
    queryKey: NOTIFICATION_KEYS.list,
    queryFn: () => notificationService.getNotifications(20),
    enabled,
    staleTime: 1000 * 15,
  });
