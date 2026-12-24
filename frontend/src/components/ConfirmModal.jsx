import { useEffect } from "react";

import { Button } from "./Button";

export function ConfirmModal({
  isOpen,
  title = "Confirm Action",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  error = "",
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      <div
        className="w-full max-w-lg bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-2 text-center">
          <h2 className="text-h2 font-bold text-dark-pink">{title}</h2>
          <p className="text-body text-black/80 whitespace-pre-line">
            {message}
          </p>
        </div>

        {error && <p className="text-small text-red text-center">{error}</p>}

        <div className="w-full grid grid-cols-2 gap-3 pt-5 border-t border-dark-gray">
          <Button
            type="button"
            fullRound
            hideShadow
            color="white"
            disabled={isLoading}
            onClick={onClose}
            className="w-full justify-center whitespace-nowrap px-4"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            fullRound
            hideShadow
            disabled={isLoading}
            onClick={onConfirm}
            className="w-full justify-center whitespace-nowrap px-4"
          >
            {isLoading ? "Processing..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
