
export default function Input({
  className = "",
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  placeholder = "",
  error,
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
            size={20}
            className="shrink-0 text-muted-foreground"
          />
        )}

        <input
          className={`
            w-full min-w-0 bg-transparent h-full
            text-sm text-foreground
            placeholder:text-muted-foreground
            outline-none
            disabled:cursor-not-allowed disabled:opacity-50
            ${className}
          `}
          placeholder={placeholder}
          {...props}
        />

        {RightIcon && (
          <RightIcon
            size={16}
            className="shrink-0 text-muted-foreground"
          />
        )}
      </div>

      {error && (
        <p className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
