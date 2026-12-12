import React, { memo } from "react";

export enum ButtonVariant {
  LIQUID = "liquid",
  ACCENT = "accent",
  SECONDARY = "secondary",
  DANGER = "danger",
  GHOST = "ghost",
}

export enum ButtonState {
  DEFAULT = "default",
  DISABLED = "disabled",
  LOADING = "loading",
  SUCCESS = "success",
}

export enum ButtonSize {
  SM = "sm",
  MD = "md",
  LG = "lg",
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: ButtonState;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  [ButtonVariant.LIQUID]:
    "glass glass-text text-[var(--label)] hover:brightness-105",
  [ButtonVariant.ACCENT]:
    "bg-[var(--tint)] text-[var(--on-tint)] hover:bg-[var(--tint-hover)] shadow-sm",
  [ButtonVariant.SECONDARY]:
    "bg-[var(--fill)] text-[var(--label)] hover:bg-[var(--fill-2)]",
  [ButtonVariant.DANGER]:
    "bg-[var(--sys-red)] text-white hover:brightness-110 shadow-sm",
  [ButtonVariant.GHOST]:
    "bg-transparent text-[var(--label-2)] hover:bg-[var(--fill)] hover:text-[var(--label)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  [ButtonSize.SM]: "min-h-9 px-4 text-[13px] rounded-xl gap-1.5",
  [ButtonSize.MD]: "min-h-[44px] px-5 text-[15px] rounded-2xl gap-2",
  [ButtonSize.LG]: "min-h-12 px-6 text-[17px] rounded-2xl gap-2.5",
};

const Button: React.FC<ButtonProps> = memo((_props) => {
  const {
    children,
    variant = ButtonVariant.LIQUID,
    size = ButtonSize.MD,
    state = ButtonState.DEFAULT,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    className = "",
    type = "button",
    ...rest
  } = _props;

  const isLoading = state === ButtonState.LOADING;
  const isSuccess = state === ButtonState.SUCCESS;
  const isDisabled = Boolean(
    disabled || state === ButtonState.DISABLED || isLoading,
  );

  return (
    <button
      type={type}
      disabled={isDisabled}
      data-refract={variant === ButtonVariant.LIQUID ? "" : undefined}
      className={[
        "inline-flex items-center justify-center font-medium tracking-[-0.012em]",
        "transition-all duration-[var(--dur-fast)] ease-[var(--ease-spring)]",
        "active:scale-[0.96] cursor-pointer select-none",
        "disabled:opacity-50 disabled:pointer-events-none",
        isSuccess
          ? "bg-[var(--sys-green)] text-white"
          : VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {isLoading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : isSuccess ? (
        <span aria-hidden="true">✓</span>
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && !isSuccess && rightIcon}
    </button>
  );
});

export default Button;
