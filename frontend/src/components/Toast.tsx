import React, { memo, useEffect, useState } from "react";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { strings } from "@/config";
import { ToastType, useToastStore } from "@/store";

type ToastProps = {
  duration?: number;
};

const ICON_COLOR: Record<ToastType, string> = {
  [ToastType.SUCCESS]: "text-[var(--sys-green)]",
  [ToastType.ERROR]: "text-[var(--sys-red)]",
  [ToastType.INFO]: "text-[var(--tint)]",
};

const Toast: React.FC<ToastProps> = memo((_props) => {
  const { duration = 2500 } = _props;
  const toast = useToastStore((s) => s.toast);
  const hideToast = useToastStore((s) => s.hideToast);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.duration ?? duration;
    if (ms <= 0) return;

    const timer = window.setTimeout(() => {
      hideToast();
    }, ms);

    return () => window.clearTimeout(timer);
  }, [toast, duration, hideToast]);

  if (!toast) return null;

  const isError = toast.type === ToastType.ERROR;

  const StatusIcon =
    toast.type === ToastType.SUCCESS
      ? CheckCircleOutlineOutlinedIcon
      : toast.type === ToastType.ERROR
        ? ErrorOutlineOutlinedIcon
        : InfoOutlinedIcon;

  const handleRetry = async () => {
    if (isRetrying || !toast.onRetry) return;
    setIsRetrying(true);
    try {
      await toast.onRetry();
    } finally {
      setIsRetrying(false);
      hideToast();
    }
  };

  return (
    <div
      key={toast.id}
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)]"
    >
      <div className="animate-toast-pop glass glass-text rounded-2xl px-3.5 py-2.5 inline-flex items-center">
        <StatusIcon
          fontSize="small"
          className={`shrink-0 ${ICON_COLOR[toast.type]}`}
        />

        <div className="animate-toast-uncover overflow-hidden">
          <div className="flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap pl-2.5">
            <p className="truncate text-[13px] font-medium text-[var(--label)]">
              {toast.message}
            </p>

            {toast.onRetry && (
              <button
                type="button"
                aria-label={strings.toast.retryAria}
                disabled={isRetrying}
                onClick={() => void handleRetry()}
                className="icon-btn shrink-0 disabled:opacity-50"
              >
                <ReplayOutlinedIcon
                  fontSize="small"
                  className={isRetrying ? "animate-spin" : undefined}
                />
              </button>
            )}

            <button
              type="button"
              aria-label={strings.toast.closeAria}
              onClick={hideToast}
              className="icon-btn shrink-0"
            >
              <CloseOutlinedIcon fontSize="small" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export default Toast;
