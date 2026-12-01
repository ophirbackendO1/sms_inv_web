export default function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-2">{label}</p>

      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 mb-1">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-xs text-muted-foreground capitalize">
            {item.name}:
          </span>
          <span className="text-xs font-semibold text-foreground">
            {item.value.toLocaleString("en-US")}
          </span>
        </div>
      ))}
    </div>
  );
};