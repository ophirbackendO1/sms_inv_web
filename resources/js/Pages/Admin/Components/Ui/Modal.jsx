import { useEffect } from "react";
import { BiX } from "react-icons/bi";
import Button from "./Button";


export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  showClose = true,
}) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-6xl",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-md animate-in fade-in-0 zoom-in-95 duration-200 ${sizes[size]}`}
      >
        {/* Header */}
        {(title || description || showClose) && (
          <div className="flex items-start justify-between gap-4 p-6">
            <div className="space-y-0.5">
              {title && (
                <h2
                  id="modal-title"
                  className="text-xl font-bold text-foreground"
                >
                  {title}
                </h2>
              )}

              {description && (
                <p className="text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>

            {showClose && (
              <Button
                variant="ghost"
                onClick={onClose}
              >
                <BiX size={16} />
              </Button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-2 border-border px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
