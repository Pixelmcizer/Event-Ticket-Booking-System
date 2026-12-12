import React, { memo, useId, useState } from "react";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { strings } from "@/config";

export enum InputSize {
  SM = "sm",
  MD = "md",
  LG = "lg",
}

export enum InputVariant {
  FILLED = "filled",
  GLASS = "glass",
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label?: string;
  error?: string;
  helperText?: string;
  size?: InputSize;
  variant?: InputVariant;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  showPasswordToggle?: boolean;
  containerClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
};

const SIZE_CLASSES: Record<InputSize, string> = {
  [InputSize.SM]: "h-9 text-[13px] rounded-xl",
  [InputSize.MD]: "h-11 text-[15px] rounded-[var(--r-row)]",
  [InputSize.LG]: "h-12 text-[17px] rounded-2xl",
};

const VARIANT_CLASSES: Record<InputVariant, string> = {
  [InputVariant.FILLED]: "bg-[var(--fill)]",
  [InputVariant.GLASS]: "glass glass-text",
};

const Input: React.FC<InputProps> = memo((_props) => {
  const {
    id,
    label,
    error,
    helperText,
    size = InputSize.MD,
    variant = InputVariant.FILLED,
    leftIcon,
    rightElement,
    showPasswordToggle = false,
    containerClassName = "",
    className = "",
    type = "text",
    ref,
    ...rest
  } = _props;

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordType = type === "password";
  const resolvedType =
    isPasswordType && showPasswordToggle && showPassword ? "text" : type;

  const hasRightContent = Boolean(
    rightElement || (isPasswordType && showPasswordToggle),
  );

  return (
    <div className={containerClassName}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-[var(--label-2)] mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--label-2)] pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          ref={ref}
          type={resolvedType}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || helperText ? messageId : undefined}
          className={[
            "w-full text-[var(--label)] placeholder:text-[var(--label-3)] outline-none focus-visible:outline-none transition",
            error
              ? "ring-2 ring-[var(--sys-red)] focus:ring-2 focus:ring-[var(--tint)]"
              : "focus:ring-2 focus:ring-[var(--tint)]",
            VARIANT_CLASSES[variant],
            SIZE_CLASSES[size],
            leftIcon ? "pl-10" : "pl-3.5",
            hasRightContent ? "pr-11" : "pr-3.5",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...rest}
        />

        {isPasswordType && showPasswordToggle ? (
          <button
            type="button"
            aria-label={
              showPassword
                ? strings.auth.hidePasswordAria
                : strings.auth.showPasswordAria
            }
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
          >
            {showPassword ? (
              <VisibilityOffOutlinedIcon fontSize="small" />
            ) : (
              <VisibilityOutlinedIcon fontSize="small" />
            )}
          </button>
        ) : (
          rightElement && (
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
              {rightElement}
            </span>
          )
        )}
      </div>

      {error ? (
        <p
          id={messageId}
          role="alert"
          className="mt-1.5 text-[12px] font-medium text-[var(--sys-red)]"
        >
          {error}
        </p>
      ) : (
        helperText && (
          <p
            id={messageId}
            className="mt-1.5 text-[12px] text-[var(--label-2)]"
          >
            {helperText}
          </p>
        )
      )}
    </div>
  );
});

export default Input;
