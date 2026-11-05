import axios, { AxiosInstance, AxiosResponse } from "axios";
import { ApiClient } from "@/interfaces/ApiClient";
import { API_URL } from "@/const";
import { apiInterceptors } from "../interceptors/apiInterceptor";

export const apiClient = async <T, R>(
  data: ApiClient<T>,
  withCredentials = false
): Promise<AxiosResponse<R>> => {
  const base = (API_URL || "http://localhost:401").replace(/\/+$/, "");
  const path = (data?.url || "").replace(/^\/+/, "");

  const axiosInstance: AxiosInstance = axios.create({
    baseURL: base,
    timeout: 30000,
  });

  // Attach request/response interceptors (headers, tokens, error handling)
  apiInterceptors(axiosInstance, withCredentials);

  const options = {
    method: data?.method,
    url: path,
    data: data.data,
    params: data.params,
    headers: data.headers,
    responseType: data.responseType || "json",
  } as any;

  return axiosInstance.request<R>(options);
};
