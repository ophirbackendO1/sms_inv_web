import Badge from "../../../Components/Ui/Badge";

const VARIANTS = {
  pending: "warning",
  completed: "success",
  failed: "danger",
  cancelled: "secondary",
  refunded: "info",
};

export default function PaymentStatusBadge({ status }) {
  const label = String(status ?? "unknown").replaceAll("_", " ");
  return <Badge size="sm" rounded="full" variant={VARIANTS[status] ?? "secondary"} className="capitalize">{label}</Badge>;
}
