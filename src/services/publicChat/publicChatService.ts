import { apiClient } from "@/services/api/apiClient";

export const CHAT_SCOPES = ["sale", "rent", "info", "discussion", "other"] as const;
export type ChatScope = (typeof CHAT_SCOPES)[number];
export const CHAT_MAX_LENGTH = 500;

/** PublicChatDto */
export interface PublicChat {
  id: number;
  sender?: string | null;
  message?: string | null;
  scope?: ChatScope | null;
  sendById?: number | null;
  classification?: string | null;
  subClassification?: { id?: number; name?: string | null } | null;
  model?: { id?: number; name?: string | null; description?: string | null } | null;
  dateCreated?: string | null;
  dateUpdated?: string | null;
  reference?: PublicChat | null;
  referenceId?: number | null;
  /** true when the logged-in account wrote it (the API may send it as "mine" or "isMine") */
  mine?: boolean | null;
  isMine?: boolean | null;
}

/** PublicChatCreateModel: message and scope are required; the ids are optional (Long). */
export interface PublicChatCreatePayload {
  message: string;
  scope: ChatScope;
  machineClassificationId?: number;
  machineSubClassificationId?: number;
  machineModelId?: number;
  referenceId?: number;
}

/** PublicChatEditModel: all three are required. */
export interface PublicChatEditPayload {
  id: number;
  message: string;
  scope: ChatScope;
}

export interface CatalogClassification {
  id: number;
  name?: string | null;
  isoName?: string | null;
}
export interface CatalogSubClassification {
  id: number;
  name?: string | null;
  classification?: CatalogClassification | null;
}
export interface CatalogModel {
  id: number;
  name?: string | null;
  description?: string | null;
  slug?: string | null;
  subClassificationDto?: CatalogSubClassification | null;
}

const asList = <T,>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  const d = data as { result?: unknown; content?: unknown } | null;
  if (Array.isArray(d?.result)) return d!.result as T[];
  if (Array.isArray(d?.content)) return d!.content as T[];
  return [];
};

export const publicChatService = {
  /** POST chat/public/create */
  create: async (payload: PublicChatCreatePayload): Promise<PublicChat | null> => {
    const res = await apiClient<PublicChatCreatePayload, PublicChat>({ method: "POST", url: "chat/public/create", data: payload }, true);
    return res.data && typeof res.data === "object" ? res.data : null;
  },

  /** POST chat/public/edit */
  edit: async (payload: PublicChatEditPayload): Promise<PublicChat | null> => {
    const res = await apiClient<PublicChatEditPayload, PublicChat>({ method: "POST", url: "chat/public/edit", data: payload }, true);
    return res.data && typeof res.data === "object" ? res.data : null;
  },

  /** POST chat/public/delete/{id} */
  remove: async (id: number) => {
    await apiClient<null, unknown>({ method: "POST", url: `chat/public/delete/${id}` }, true);
  },

  /** POST chat/public/report/{id} */
  report: async (id: number) => {
    await apiClient<null, unknown>({ method: "POST", url: `chat/public/report/${id}` }, true);
  },

  /** chat/public/reference/{referenceId}: the message this one replies to. */
  reference: async (referenceId: number): Promise<PublicChat | null> => {
    const url = `chat/public/reference/${referenceId}`;
    let res;
    try {
      res = await apiClient<null, PublicChat>({ method: "GET", url }, true);
    } catch (err: any) {
      if (err?.response?.status !== 405) throw err;
      res = await apiClient<null, PublicChat>({ method: "POST", url }, true); // in case the endpoint is POST
    }
    return res.data && typeof res.data === "object" ? res.data : null;
  },

  /**
   * POST chat/public/list/search: one page of public chat, newest first (pageNumber 0 = latest).
   * No filters: scope and machine ids are null.
   */
  search: async (pageNumber: number, pageSize = 20): Promise<{ items: PublicChat[]; hasMore: boolean }> => {
    const res = await apiClient<object, any>(
      {
        method: "POST",
        url: "chat/public/list/search",
        data: {
          scope: null,
          machineClassificationId: null,
          machineSubClassificationId: null,
          machineModelId: null,
          pageRequest: { pageNumber, pageSize, sortBy: "id", sortDirection: "DESC" },
        },
      },
      true
    );
    const items = asList<PublicChat>(res.data).filter((c) => c && typeof c.id === "number");
    const total = Number(res.data?.apiPageRequest?.totalElements);
    return { items, hasMore: Number.isFinite(total) && total > 0 ? (pageNumber + 1) * pageSize < total : items.length >= pageSize };
  },

  /** POST chat/public/list/mine: this account's own messages, newest first. */
  listMine: async (pageSize = 50): Promise<PublicChat[]> => {
    const res = await apiClient<object, unknown>(
      { method: "POST", url: "chat/public/list/mine", data: { pageNumber: 0, pageSize, sortBy: "id", sortDirection: "DESC" } },
      true
    );
    return asList<PublicChat>(res.data);
  },

  // Catalog for the optional machine fields (public lists).
  classifications: async () =>
    asList<CatalogClassification>((await apiClient<null, unknown>({ method: "GET", url: "public/classification/machine/list" })).data),
  subClassifications: async () =>
    asList<CatalogSubClassification>(
      (await apiClient<null, unknown>({ method: "GET", url: "public/classification/machine/list/sub-classification" })).data
    ),
  models: async () =>
    asList<CatalogModel>((await apiClient<null, unknown>({ method: "GET", url: "public/classification/machine/list/models" })).data),
};

export const isMineChat = (chat: PublicChat, myIds: Set<number>) => !!(chat.mine || chat.isMine || myIds.has(chat.id));
export const referenceIdOf = (chat: PublicChat) => chat.reference?.id ?? chat.referenceId ?? null;
/** A reply: the message carries a reference object or a reference id. */
export const isReplyChat = (chat: PublicChat) => !!chat.reference || chat.referenceId != null;
