import Badge from "../../../Components/Ui/Badge";
import { STATUS_BADGE_MAP } from "../libs/constants";

export default function InventoryStatusBadge({
  status,
  size = "sm",
  rounded = "full",
  className = "",
}) {
  const config = STATUS_BADGE_MAP[status] ?? {
    label: status || "-",
    className: "bg-muted text-muted-foreground",
  };

  return (
    <Badge
      size={size}
      rounded={rounded}
      className={`${config.className} ${className}`}
    >
      {config.label}
    </Badge>
  );
}
