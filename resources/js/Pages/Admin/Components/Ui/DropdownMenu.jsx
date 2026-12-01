import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function DropdownMenu({
  trigger,
  align = "right",
  children,
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    placement: "bottom",
  });

  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  const updatePosition = () => {
    const triggerElement = triggerRef.current;
    const menuElement = menuRef.current;

    if (!triggerElement || !menuElement) return;

    const rect = triggerElement.getBoundingClientRect();
    const menuRect = menuElement.getBoundingClientRect();

    const gap = 8;
    const edge = 8;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const spaceBelow = viewportHeight - rect.bottom - edge;
    const spaceAbove = rect.top - edge;

    // Choose placement
    const openAbove =
      spaceBelow < menuRect.height + gap &&
      spaceAbove > spaceBelow;

    // Vertical position
    let top = openAbove
      ? rect.top - menuRect.height - gap
      : rect.bottom + gap;

    // Horizontal position
    let left =
      align === "right"
        ? rect.right - menuRect.width
        : rect.left;

    // Prevent horizontal overflow
    left = Math.max(
      edge,
      Math.min(left, viewportWidth - menuRect.width - edge)
    );

    // Prevent vertical overflow
    top = Math.max(
      edge,
      Math.min(top, viewportHeight - menuRect.height - edge)
    );

    setPosition({
      top,
      left,
      placement: openAbove ? "top" : "bottom",
    });
  };

  // Update position after menu is mounted
  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();
  }, [open, align, children]);

  // Outside click & Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (
        !menuRef.current?.contains(event.target) &&
        !triggerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Update position on scroll & resize
  useEffect(() => {
    if (!open) return;

    const handleUpdate = () => updatePosition();

    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);

    return () => {
      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("scroll", handleUpdate, true);
    };
  }, [open, align]);

  return (
    <>
      {/* Trigger */}
      <div
        ref={triggerRef}
        className="inline-flex"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        {trigger}
      </div>

      {/* Dropdown */}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              visibility:
                position.top === 0 && position.left === 0
                  ? "hidden"
                  : "visible",
            }}
            className={`
              z-[9999]
              min-w-40
              max-w-[calc(100vw-16px)]
              max-h-[calc(100vh-16px)]
              overflow-y-auto
              rounded-lg
              border border-border
              bg-popover
              py-1.5
              text-popover-foreground
              shadow-lg
              animate-in fade-in-0 zoom-in-95
            `}
          >
            <div role="button" onClick={() => setOpen(false)}>{children}</div>
          </div>,
          document.body
        )}
    </>
  );
}

export function DropdownMenuItem({
  children,
  variant,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      {...props}
      className={`
        flex w-full items-center gap-2.5
        px-2.5 py-1.5
        text-left text-sm font-medium
        transition-colors
        cursor-pointer
        ${variant === "destructive"
          ? "text-destructive hover:bg-destructive/10"
          : "text-popover-foreground hover:bg-accent hover:text-accent-foreground"
        }
        ${className}
      `}
    >
      {children}
    </button>
  );
}
