import {
  useAuthStore as __authStore__,
  store,
  setToken,
  clearAuth,
  setUser,
} from "./useAuthStore";

export const useAuthStore = {
  useAuthStore: __authStore__,
  store,
  setToken,
  clearAuth,
  setUser,
};

export type { User } from "./useAuthStore";
export {
  useToastStore,
  showToast,
  hideToast,
  ToastType,
  type ToastPayload,
} from "./useToastStore";
