const BUTTON_VARIANTS = {
  primary: "bg-primary text-primary-foreground hover:opacity-90",

  secondary:
    "bg-secondary text-secondary-foreground hover:opacity-80",

  destructive:
    "bg-destructive text-destructive-foreground hover:opacity-90",

  outline:
    "border border-border bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",

  ghost:
    "bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",

  link:
    "bg-transparent text-primary underline-offset-4 hover:underline px-0",

};

export default function Button({
  variant = "primary",
  className = "",
  children,
  icon: Icon,
  ...props
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2
        rounded-lg px-[19px] h-[40px]
        text-sm font-semibold
        transition-colors duration-200
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-ring focus-visible:ring-offset-2
        disabled:pointer-events-none disabled:opacity-50
        ${BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}
