import Badge from "../../../Components/Ui/Badge";
import { CONTRACT_STATUS_STYLES } from "../libs/constants";

export default function ContractStatusBadge({ status }) {
  const normalizedStatus = String(status ?? "").toLowerCase();
  return (
    <Badge size="sm" rounded="full" className={CONTRACT_STATUS_STYLES[normalizedStatus] ?? CONTRACT_STATUS_STYLES.unknown}>
      {normalizedStatus ? normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1) : "—"}
    </Badge>
  );
}
