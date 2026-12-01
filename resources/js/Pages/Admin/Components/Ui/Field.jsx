
export default function Field({
  label,
  htmlFor,
  required = false,
  error,
  description,
  children,
  className = "",
}) {
  return (
    <div className={`grid gap-2 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-medium leading-none text-foreground"
        >
          {label}
          {required && (
            <span className="ml-1 text-destructive">*</span>
          )}
        </label>
      )}

      {children}

      {error ? (
        <p className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : description ? (
        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
