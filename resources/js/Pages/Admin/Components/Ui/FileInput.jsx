import { BiFile, BiUpload } from "react-icons/bi";

export default function FileInput({
  className = "",
  error,
  placeholder = "Choose a file",
  accept,
  multiple = false,
  onChange,
  value,
  disabled = false,
  ...props
}) {
  const files = value
    ? Array.from(value)
    : [];

  return (
    <div className="w-full">
      <label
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
          ${disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer"
          }
          ${className}
        `}
      >
        <BiFile
          size={16}
          className="shrink-0 text-muted-foreground"
        />

        <span className="flex-1 min-w-0 truncate text-sm text-muted-foreground">
          {files.length > 0
            ? files.map((file) => file.name).join(", ")
            : placeholder}
        </span>

        <BiUpload
          size={16}
          className="shrink-0 text-muted-foreground"
        />

        <input
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={onChange}
          {...props}
        />
      </label>

      {error && (
        <p className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
