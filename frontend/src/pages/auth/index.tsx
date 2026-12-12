//library imports
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

//file imports
import Button, {
  ButtonSize,
  ButtonState,
  ButtonVariant,
} from "@/components/Button";
import Input from "@/components/Input";
import { images, strings } from "@/config";
import { useLogin } from "./hooks/api/useLogin";
import { useRegister } from "./hooks/api/useRegister";
import { getAuthResolver } from "./utils/validation";
import type { AuthFormValues } from "./utils/validation";

enum AuthMode {
  LOGIN = "login",
  REGISTER = "register",
}

const SLIDE_SWAP_DELAY_MS = 220;
const FADE_IN_DELAY_MS = 460;

type AuthScreenProps = {};

const AuthScreen: React.FC<AuthScreenProps> = memo((_props) => {
  const {} = _props;

  const [slideMode, setSlideMode] = useState<AuthMode>(AuthMode.LOGIN);
  const [contentMode, setContentMode] = useState<AuthMode>(AuthMode.LOGIN);
  const [isFormVisible, setIsFormVisible] = useState(true);

  const swapTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const { login, loginStatus, loginError, resetLogin } = useLogin();
  const {
    register: registerUser,
    registrationStatus,
    registrationError,
    resetRegistration,
  } = useRegister();

  const isSlideLogin = slideMode === AuthMode.LOGIN;
  const isContentLogin = contentMode === AuthMode.LOGIN;

  //form hook, would be better o use formik, i like formik more than tha
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AuthFormValues>({
    mode: "onBlur",
    resolver: getAuthResolver(isContentLogin),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  //cleaner
  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const activeStatus = isContentLogin ? loginStatus : registrationStatus;
  const apiError = isContentLogin ? loginError : registrationError;
  const apiErrorMessage =
    apiError?.response?.data?.message ?? apiError?.message;

  const buttonState =
    activeStatus === "pending"
      ? ButtonState.LOADING
      : activeStatus === "success"
        ? ButtonState.SUCCESS
        : ButtonState.DEFAULT;

  const handleModeChange = useCallback(
    (nextMode: AuthMode) => {
      if (nextMode === slideMode) return;

      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);

      setSlideMode(nextMode);
      setIsFormVisible(false);
      resetLogin();
      resetRegistration();

      swapTimerRef.current = window.setTimeout(() => {
        setContentMode(nextMode);
        reset({ email: "", password: "", confirmPassword: "" });
      }, SLIDE_SWAP_DELAY_MS);

      fadeTimerRef.current = window.setTimeout(() => {
        setIsFormVisible(true);
      }, FADE_IN_DELAY_MS);
    },
    [slideMode, resetLogin, resetRegistration, reset],
  );

  const submitValues = useCallback(
    (values: AuthFormValues) => {
      if (isContentLogin) {
        login({ email: values.email, password: values.password });
        return;
      }

      registerUser({ email: values.email, password: values.password });
    },
    [isContentLogin, login, registerUser],
  );

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter") return;
    const target = e.target as HTMLElement;
    if (target.tagName !== "INPUT") return;

    const inputs = Array.from(
      e.currentTarget.querySelectorAll<HTMLInputElement>(
        "input:not(:disabled)",
      ),
    );
    const currentIndex = inputs.indexOf(target as HTMLInputElement);
    if (currentIndex !== -1 && currentIndex < inputs.length - 1) {
      e.preventDefault();
      inputs[currentIndex + 1].focus();
    }
  };

  return (
    <main className="min-h-dvh md:h-dvh w-full bg-[var(--surface)] overflow-x-hidden md:overflow-hidden grid grid-cols-1 md:grid-cols-2">
      {/* Image side: left on login, slides right on register (stays on top during transition) */}
      <div
        className={[
          "hidden md:block relative z-20 h-full overflow-hidden bg-[var(--surface-2)]",
          "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isSlideLogin ? "md:translate-x-0" : "md:translate-x-full",
        ].join(" ")}
      >
        <img
          src={images.auth_side_img}
          alt={strings.auth.sideImageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Form side: right on login, slides left on register */}
      <div
        className={[
          "relative z-10 min-h-dvh md:h-full md:overflow-y-auto flex items-center justify-center p-5 sm:p-8 lg:p-12",
          "transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isSlideLogin ? "md:translate-x-0" : "md:-translate-x-full",
        ].join(" ")}
      >
        <div
          className={[
            "w-full max-w-[400px] transition-opacity duration-200 ease-out",
            isFormVisible ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          <div className="flex flex-col items-center text-center mb-6">
            {/*<div className="h-12 w-12 rounded-2xl bg-[var(--tint-soft)] text-[var(--tint)] flex items-center justify-center mb-3">
              <ConfirmationNumberOutlinedIcon fontSize="medium" />
            </div>*/}
            <h1 className="text-[22px] font-semibold tracking-[-0.022em] text-[var(--label)]">
              {isContentLogin
                ? strings.auth.loginTitle
                : strings.auth.registerTitle}
            </h1>
            <p className="mt-1 text-[13px] text-[var(--label-2)]">
              {isContentLogin
                ? strings.auth.loginSubtitle
                : strings.auth.registerSubtitle}
            </p>
          </div>

          <div
            className="segmented mb-6"
            role="tablist"
            aria-label={strings.auth.authModeAria}
          >
            <button
              type="button"
              role="tab"
              aria-selected={isSlideLogin}
              className="flex-1"
              onClick={() => handleModeChange(AuthMode.LOGIN)}
            >
              {strings.auth.signInTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSlideLogin}
              className="flex-1"
              onClick={() => handleModeChange(AuthMode.REGISTER)}
            >
              {strings.auth.createAccountTab}
            </button>
          </div>

          <form
            onSubmit={handleSubmit(submitValues)}
            onKeyDown={handleFormKeyDown}
            className="space-y-4"
            noValidate
          >
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              label={strings.auth.emailLabel}
              placeholder={strings.auth.emailPlaceholder}
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              id="auth-password"
              type="password"
              showPasswordToggle
              autoComplete={
                isContentLogin ? "current-password" : "new-password"
              }
              label={strings.auth.passwordLabel}
              placeholder={
                isContentLogin
                  ? strings.auth.passwordPlaceholderLogin
                  : strings.auth.passwordPlaceholderRegister
              }
              error={errors.password?.message}
              {...register("password")}
            />

            {!isContentLogin && (
              <Input
                id="auth-confirm-password"
                type="password"
                showPasswordToggle
                autoComplete="new-password"
                label={strings.auth.confirmPasswordLabel}
                placeholder={strings.auth.confirmPasswordPlaceholder}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            )}

            {apiErrorMessage && (
              <p
                role="alert"
                className="text-[13px] font-medium text-[var(--sys-red)] rounded-[var(--r-row)] px-3.5 py-2.5"
              >
                {apiErrorMessage}
              </p>
            )}

            <div className="pt-1">
              <Button
                type="submit"
                variant={ButtonVariant.ACCENT}
                size={ButtonSize.MD}
                state={buttonState}
                fullWidth
              >
                {isContentLogin
                  ? strings.auth.signInButton
                  : strings.auth.createAccountButton}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
});

export default AuthScreen;
