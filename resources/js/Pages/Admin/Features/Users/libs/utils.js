import { schools } from "../../../Database/schools";

export const displayValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return "—";
  return value;
};

export const getSchoolName = (schoolId) => {
  return schools.find((item) => item.id === schoolId).name ?? ''
}