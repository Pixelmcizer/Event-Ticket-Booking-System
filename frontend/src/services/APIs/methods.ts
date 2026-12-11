import type { AxiosRequestConfig } from "axios";
import { AxiosInstance } from "./axiosInstance";
import type { api_type } from "@venuza/shared";

export const getApi = async <T>(
  url: api_type.EndpointPath,
  config?: AxiosRequestConfig,
): Promise<T> => {
  const response = await AxiosInstance.get<T>(url, config);
  return response.data;
};

export const postApi = async <T, D>(
  url: api_type.EndpointPath,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> => {
  const response = await AxiosInstance.post<T>(url, data, config);
  return response.data;
};

export const putApi = async <T, D>(
  url: api_type.EndpointPath,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> => {
  const response = await AxiosInstance.put<T>(url, data, config);
  return response.data;
};

export const deleteApi = async <T>(
  url: api_type.EndpointPath,
  config?: AxiosRequestConfig,
): Promise<T> => {
  const response = await AxiosInstance.delete<T>(url, config);
  return response.data;
};

export const patchApi = async <T, D>(
  url: api_type.EndpointPath,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<T> => {
  const response = await AxiosInstance.patch<T>(url, data, config);
  return response.data;
};
