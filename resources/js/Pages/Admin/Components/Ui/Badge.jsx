import { cn } from "cn";

const variants = {
  primary: "bg-primary/10 text-primary",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  secondary: "bg-gray-100 text-gray-600",
  outline: "border border-gray-300 text-gray-600 bg-transparent",
};

const sizes = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-sm",
};

export default function Badge({
  children,
  variant = "secondary",
  size = "md",
  rounded = "md",
  className = "",
}) {
  const roundedStyles = {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  };

  return (
    <span
      className={cn(`inline-flex items-center justify-center
        font-medium whitespace-nowrap capitalize`,
        variants[variant] ?? variants.secondary,
        sizes[size] ?? sizes.md,
        roundedStyles[rounded] ?? roundedStyles.md,
        className
      )}
    >
      {children}
    </span>
  );
}
