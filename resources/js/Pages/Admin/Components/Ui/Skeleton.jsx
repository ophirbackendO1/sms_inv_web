import { cn } from "cn";

export default function Skeleton({ className, ...props }) {
  return <div {...props} className={cn('h-1 w-12 bg-muted animate-pulse rounded', className)} />
}