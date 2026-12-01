export const displayValue = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") return "—";
  return value;
};