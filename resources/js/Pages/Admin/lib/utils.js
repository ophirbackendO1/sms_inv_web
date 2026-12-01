export function handleChange(event, setForm) {
  const { name, value } = event.target;
  setForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

export const formatCurrency = (amount) => `${amount.toLocaleString("en-US")} MMK`;

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) : "-";