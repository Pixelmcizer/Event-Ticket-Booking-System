import { create } from "zustand";

export enum ToastType {
  SUCCESS = "success",
  ERROR = "error",
  INFO = "info",
}

export interface ToastPayload {
  id: string;
  message: string;
  type: ToastType;
  onRetry?: () => void;
  duration?: number;
}

interface ToastState {
  toast: ToastPayload | null;
  showToast: (payload: Omit<ToastPayload, "id">) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toast: null,
  showToast: (payload) =>
    set({
      toast: {
        ...payload,
        id: crypto.randomUUID(),
      },
    }),
  hideToast: () => set({ toast: null }),
}));

export const showToast = (payload: Omit<ToastPayload, "id">) =>
  useToastStore.getState().showToast(payload);

export const hideToast = () => useToastStore.getState().hideToast();
