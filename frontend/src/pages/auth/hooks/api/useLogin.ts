import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, authTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { ROUTES, strings } from "@/config";
import { methods } from "@/services/APIs";
import { showToast, ToastType, useAuthStore } from "@/store";

export const useLogin = () => {
  const navigate = useNavigate();

  const { mutate, status, error, reset } = useMutation<
    authTypes.AuthResponse,
    AxiosError<api_type.ApiErrorBody>,
    authTypes.Login
  >({
    mutationFn: (data: authTypes.Login) =>
      methods.postApi<authTypes.AuthResponse, authTypes.Login>(
        api_endpoints.AUTH.LOGIN.path,
        data,
      ),
    onSuccess: (res) => {
      useAuthStore.setToken(res.payload.accessToken);
      useAuthStore.setUser(res.payload.user);
      showToast({
        type: ToastType.SUCCESS,
        message: strings.auth.signInTab,
      });
      navigate(ROUTES.HOME, { replace: true });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message:
          err.response?.data?.message ?? strings.auth.errors.invalidCredentials,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    login: mutate,
    loginStatus: status,
    loginError: error,
    resetLogin: reset,
  };
};
