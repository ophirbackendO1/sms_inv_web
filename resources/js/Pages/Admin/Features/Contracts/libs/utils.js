import { packages } from "../../../Database/packages";
import { schools } from "../../../Database/schools";
import { contracts } from "../../../Database/contracts";

export const displayValue = (value) => value === null || value === undefined || String(value).trim() === "" ? "—" : value;
export const packageName = (id) => packages.find((item) => item.id === Number(id))?.name ?? `Package #${id}`;
export const schoolName = (id) => schools.find((item) => item.id === Number(id))?.name ?? `School #${id}`;

export function hasSchoolSoftwareAccess(schoolId, date = new Date()) {
  const today = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return contracts.some((contract) =>
    Number(contract.school_id) === Number(schoolId)
    && contract.status === "active"
    && contract.start_date <= today
    && contract.end_date >= today
  );
}
