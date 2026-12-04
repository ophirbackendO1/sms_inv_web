import { useEffect, useRef, useState } from "react";
import { BiCalendar, BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { REPORT_MONTH_OPTIONS } from "../libs/constants";
import { formatMonthYearLabel } from "../libs/utils";
import PurchaseDateInput from "./purchase-date-input";

function GridPopoverPicker({
  id,
  ariaLabel,
  label,
  headerLabel,
  prevAriaLabel,
  nextAriaLabel,
  onPrev,
  onNext,
  options,
  selectedValue,
  onSelect,
  open,
  setOpen,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, setOpen]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3.5 text-left text-sm text-foreground shadow-xs transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <span className="truncate tabular-nums">{label}</span>
        <BiCalendar size={16} className="shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label={prevAriaLabel}
              onClick={onPrev}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <BiChevronLeft size={18} />
            </button>
            <span className="text-sm font-bold tabular-nums">{headerLabel}</span>
            <button
              type="button"
              aria-label={nextAriaLabel}
              onClick={onNext}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <BiChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {options.map((item) => {
              const isSelected = item.value === selectedValue;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    onSelect(item.value);
                    setOpen(false);
                  }}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold tabular-nums transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MonthYearPopoverPicker({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [selectedYear, selectedMonth] = String(value || "2026-11").split("-");
  const [viewYear, setViewYear] = useState(Number(selectedYear) || 2026);

  useEffect(() => {
    const parsedYear = Number(selectedYear);
    if (Number.isFinite(parsedYear) && parsedYear > 0) {
      setViewYear(parsedYear);
    }
  }, [selectedYear, open]);

  const options = REPORT_MONTH_OPTIONS.map((item) => ({
    value: `${viewYear}-${item.value}`,
    label: item.shortLabel,
  }));

  return (
    <GridPopoverPicker
      id={id}
      ariaLabel="Filter sales report by month and year"
      label={formatMonthYearLabel(value)}
      headerLabel={String(viewYear)}
      prevAriaLabel="Previous year"
      nextAriaLabel="Next year"
      onPrev={() => setViewYear((y) => y - 1)}
      onNext={() => setViewYear((y) => y + 1)}
      options={options}
      selectedValue={`${selectedYear}-${selectedMonth}`}
      onSelect={onChange}
      open={open}
      setOpen={setOpen}
    />
  );
}

function YearPopoverPicker({ id, value, onChange }) {
  const [open, setOpen] = useState(false);
  const selectedYear = Number(value) || 2026;
  const [startYear, setStartYear] = useState(
    Math.floor((selectedYear - 1) / 12) * 12 + 1
  );

  useEffect(() => {
    if (open) {
      const current = Number(value) || 2026;
      setStartYear(Math.floor((current - 1) / 12) * 12 + 1);
    }
  }, [open, value]);

  const options = Array.from({ length: 12 }, (_, idx) => {
    const yr = String(startYear + idx);
    return { value: yr, label: yr };
  });

  return (
    <GridPopoverPicker
      id={id}
      ariaLabel="Filter sales report by year"
      label={String(selectedYear)}
      headerLabel={`${options[0].label} – ${options[options.length - 1].label}`}
      prevAriaLabel="Previous year range"
      nextAriaLabel="Next year range"
      onPrev={() => setStartYear((y) => y - 12)}
      onNext={() => setStartYear((y) => y + 12)}
      options={options}
      selectedValue={String(selectedYear)}
      onSelect={onChange}
      open={open}
      setOpen={setOpen}
    />
  );
}

/**
 * Period value input that adapts between daily date, month-year, and year pickers.
 */
export default function ReportPeriodPicker({
  period,
  date,
  month,
  year,
  onDateChange,
  onMonthChange,
  onYearChange,
}) {
  if (period === "monthly") {
    return (
      <MonthYearPopoverPicker
        id="sales-report-month"
        value={month}
        onChange={onMonthChange}
      />
    );
  }

  if (period === "yearly") {
    return (
      <YearPopoverPicker
        id="sales-report-year"
        value={year}
        onChange={onYearChange}
      />
    );
  }

  return (
    <PurchaseDateInput
      id="sales-report-date"
      ariaLabel="Filter sales report by date"
      value={date}
      onChange={onDateChange}
      placeholder="Select date"
    />
  );
}
