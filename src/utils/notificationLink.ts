import { AppNotification } from "@/types/notification";

/** Where a notification opens, from what it is about. null = nothing to open. */
export const notificationLink = (n: AppNotification): string | null => {
  const entity = (n.entity || "").toLowerCase().replace(/[^a-z]/g, "");
  const id = n.entityId;
  if (entity.includes("contract")) return id ? `/contracts/${id}` : "/contracts";
  if (entity.includes("project")) return "/projects";
  if (entity.includes("quotation")) return "/requests";
  if (entity.includes("request")) return id ? `/requests/${id}` : "/requests";
  return null;
};
