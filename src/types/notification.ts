export interface AppNotification {
  id: number;
  /** What the notification is about, e.g. "QuotationRequest", "Contract". */
  entity?: string | null;
  entityId?: number | null;
  createdDt?: string | null;
  seen?: boolean | null;
  title?: string | null;
  message?: string | null;
}
