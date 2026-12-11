//library imports
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
//file imports
import { useAuthStore } from "@/store";

const API_BASE_URL = import.meta.env.VITE_API_URL;

const AUTH_SKIP_REFRESH_PATHS = ["/auth/login", "/auth/register"];

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

export const AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const authStore = useAuthStore;

//request middleware
AxiosInstance.interceptors.request.use((config) => {
  const token = authStore.store.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = AxiosInstance.post<{ accessToken: string }>(
      "/auth/refresh",
    )
      .then((res) => {
        const nextToken = res.data.accessToken;
        authStore.setToken(nextToken);
        return nextToken;
      })
      .catch(() => {
        authStore.clearAuth();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

//response middleware for 401 and if so then just fire the refresh the refresh token
AxiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const url = originalRequest?.url || "";
    const shouldSkip = AUTH_SKIP_REFRESH_PATHS.some((path) =>
      url.includes(path),
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkip
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return AxiosInstance(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);
