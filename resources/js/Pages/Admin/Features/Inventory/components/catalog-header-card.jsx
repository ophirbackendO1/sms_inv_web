import { BiPlus } from "react-icons/bi";
import Badge from "../../../Components/Ui/Badge";
import Button from "../../../Components/Ui/Button";
import Card from "../../../Components/Ui/Card";
import Skeleton from "../../../Components/Ui/Skeleton";

export function CatalogHeaderCard({
  title,
  countLabel,
  description,
  actionLabel,
  onAction,
  extraActions = null,
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-foreground">{title}</h2>
            {countLabel && (
              <Badge
                variant="primary"
                size="sm"
                rounded="full"
                className="border border-primary/25"
              >
                {countLabel}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {extraActions}
          <Button icon={BiPlus} variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function CardGridSkeleton({ count = 3 }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-border bg-card p-4 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <Skeleton className="mt-5 h-5 w-24 rounded-md" />
        </div>
      ))}
    </div>
  );
}
