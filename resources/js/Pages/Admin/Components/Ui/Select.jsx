import { BiChevronDown } from "react-icons/bi";

export default function Select({
  children,
  className = "",
  leftIcon: LeftIcon,
  placeholder = "Select an option",
  error,
  value,
  onChange,
  ...props
}) {
  return (
    <div className="w-full">
      <div
        className={`
          flex items-center gap-2
          w-full rounded-lg border
          bg-card px-[16px] h-[40px] shadow-xs
          transition-colors duration-200
          focus-within:ring-1 focus-within:ring-ring
          ring-offset-1
          ${error
            ? "border-destructive focus-within:ring-destructive"
            : "border-input"
          }
        `}
      >
        {LeftIcon && (
          <LeftIcon
            size={16}
            className="shrink-0 text-muted-foreground"
          />
        )}

        <select
          value={value}
          onChange={onChange}
          className={`
            w-full min-w-0 h-full
            bg-transparent text-sm
            outline-none cursor-pointer
            text-foreground
            disabled:cursor-not-allowed disabled:opacity-50
            ${className}
          `}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {children}
        </select>
      </div>

      {error && (
        <p className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}


export function SelectOption({
  value,
  children,
  disabled = false,
}) {
  return (
    <option value={value} disabled={disabled} className="text-black">
      {children}
    </option>
  );
}
