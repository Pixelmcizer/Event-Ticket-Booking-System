import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api_endpoints } from "@venuza/shared";
import type { api_type, authTypes } from "@venuza/shared";
import type { AxiosError } from "axios";
import { ROUTES, strings } from "@/config";
import { methods } from "@/services/APIs";
import { showToast, ToastType, useAuthStore } from "@/store";

export const useRegister = () => {
  const navigate = useNavigate();

  const { mutate, status, error, reset } = useMutation<
    authTypes.AuthResponse,
    AxiosError<api_type.ApiErrorBody>,
    authTypes.Register
  >({
    mutationFn: (data: authTypes.Register) =>
      methods.postApi<authTypes.AuthResponse, authTypes.Register>(
        api_endpoints.AUTH.REGISTER.path,
        data,
      ),
    onSuccess: (res) => {
      useAuthStore.setToken(res.payload.accessToken);
      useAuthStore.setUser(res.payload.user);
      showToast({
        type: ToastType.SUCCESS,
        message: strings.auth.createAccountTab,
      });
      navigate(ROUTES.HOME, { replace: true });
    },
    onError: (err, variables) => {
      showToast({
        type: ToastType.ERROR,
        message:
          err.response?.data?.message ?? strings.auth.errors.invalidDetails,
        onRetry: () => mutate(variables),
      });
    },
  });

  return {
    register: mutate,
    registrationStatus: status,
    registrationError: error,
    resetRegistration: reset,
  };
};
