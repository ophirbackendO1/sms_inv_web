export default function DashboardStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accentClass = "border-l-primary",
  iconBoxClass = "bg-primary/10 text-primary",
  valueClass = "text-foreground",
}) {
  return (
    <div
      className={`rounded-xl border border-border border-l-4 bg-card p-4 shadow-sm transition-shadow hover:shadow-md ${accentClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        {Icon && (
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${iconBoxClass}`}
          >
            <Icon size={15} />
          </span>
        )}
      </div>

      <div className="mt-3 text-right">
        <p className={`text-xl font-bold tracking-tight tabular-nums ${valueClass}`}>
          {value}
        </p>
        {subtext && (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtext}</p>
        )}
      </div>
    </div>
  );
}
