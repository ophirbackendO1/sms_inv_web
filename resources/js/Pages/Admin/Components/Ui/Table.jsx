import { cn } from "cn";

export function Table({
  className,
  children,
  ...props
}) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
      <table
        className={cn(
          "w-full border-collapse text-left text-sm",
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({
  className,
  children,
  ...props
}) {
  return (
    <thead
      className={cn("bg-muted/40", className)}
      {...props}
    >
      {children}
    </thead>
  );
}

export function TableBody({
  className,
  children,
  ...props
}) {
  return (
    <tbody className={className} {...props}>
      {children}
    </tbody>
  );
}

export function TableRowHeader({
  className,
  children,
  ...props
}) {
  return (
    <tr
      className={cn("border-b border-border", className)}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableHead({
  className,
  children,
  ...props
}) {
  return (
    <th
      className={cn(
        "h-[46px] px-4 text-sm font-semibold tracking-wider text-muted-foreground",
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function TableRow({
  className,
  children,
  ...props
}) {
  return (
    <tr
      className={cn(
        "border-b border-border/70 transition-colors hover:bg-muted/30 last:border-0",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableCell({
  className,
  children,
  ...props
}) {
  return (
    <td
      className={cn(
        "h-[46px] px-4 text-base text-card-foreground",
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function TableFooter({
  className,
  children,
  ...props
}) {
  return (
    <tfoot
      className={cn(
        "border-t border-border bg-muted/40",
        className
      )}
      {...props}
    >
      {children}
    </tfoot>
  );
}

export function TableActionButtonGroup({
  className,
  children,
}) {
  return (
    <div className={cn(
      "flex items-center gap-2 justify-center",
      className
    )}>
      {children}
    </div>
  )
}

export function TableActionButton({
  className,
  icon: Icon,
  ...props
}) {
  return (
    <button
      className={cn(
        "size-[32px] text-muted-foreground flex items-center justify-center rounded-md transition-colors",
        className)}
      {...props}
    >
      {<Icon size={16} />}
    </button>
  )
}
