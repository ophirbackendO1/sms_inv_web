import { useRef } from "react";
import { BiCalendar, BiX } from "react-icons/bi";
import { formatDashDate } from "../libs/utils";

/**
 * Date trigger button paired with a native date input so dates render as DD-MM-YYYY.
 */
export default function PurchaseDateInput({
  id,
  value,
  onChange,
  placeholder = "Select date",
  clearable = false,
  error = "",
  ariaLabel = "Select date",
}) {
  const inputRef = useRef(null);

  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback to focus/click when showPicker is blocked by the browser.
      }
    }
    el.focus();
    el.click();
  };

  return (
    <div className="w-full">
      <div
        className={`relative flex h-[40px] w-full items-center justify-between gap-2 rounded-lg border bg-card px-3.5 shadow-xs transition-colors ${
          error ? "border-destructive" : "border-input"
        }`}
      >
        <button
          type="button"
          onClick={openPicker}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left text-sm outline-none"
        >
          <span
            className={`truncate tabular-nums ${
              value ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {value ? formatDashDate(value) : placeholder}
          </span>
          <BiCalendar size={16} className="shrink-0 text-muted-foreground" />
        </button>

        {clearable && value && (
          <button
            type="button"
            aria-label="Clear date filter"
            onClick={() => onChange("")}
            className="relative z-10 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <BiX size={14} />
          </button>
        )}

        <input
          ref={inputRef}
          id={id}
          type="date"
          aria-label={ariaLabel}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      </div>

      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
