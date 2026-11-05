export type ApiMethods = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface ApiClient<T = any> {
  method: ApiMethods;
  url: string;
  data?: T;
  params?: any;
  headers?: Record<string, string>;
  responseType?: "arraybuffer" | "json" | "blob" | "text";
}
