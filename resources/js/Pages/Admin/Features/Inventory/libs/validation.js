function validatePositiveOrZeroNumber(value, label, allowZero = true) {
  if (value === "" || value === null || value === undefined) {
    return `${label} is required.`;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || (allowZero ? num < 0 : num <= 0)) {
    return allowZero
      ? `${label} must be 0 or greater.`
      : `${label} must be greater than 0.`;
  }
  return "";
}

export function validateProductForm(form) {
  const errors = {};
  if (!String(form.sku ?? "").trim()) errors.sku = "SKU is required.";
  if (!String(form.name ?? "").trim()) errors.name = "Product name is required.";
  if (!form.category_id) errors.category_id = "Category is required.";
  if (!String(form.unit ?? "").trim()) errors.unit = "Unit is required.";

  const stockErr = validatePositiveOrZeroNumber(form.stock, "Stock quantity");
  if (stockErr) errors.stock = stockErr;

  const limitErr = validatePositiveOrZeroNumber(form.min_limit, "Minimum limit");
  if (limitErr) errors.min_limit = limitErr;

  const costErr = validatePositiveOrZeroNumber(form.cost_price, "Purchase price");
  if (costErr) errors.cost_price = costErr;

  const marginErr = validatePositiveOrZeroNumber(form.margin_value, "Margin");
  if (marginErr) errors.margin_value = marginErr;

  return errors;
}

export function validateCategoryForm(form) {
  const errors = {};
  if (!String(form.name ?? "").trim()) errors.name = "Category name is required.";
  return errors;
}

export function validateUnitForm(form) {
  const errors = {};
  if (!String(form.code ?? "").trim()) errors.code = "Symbol is required.";
  if (!String(form.name ?? "").trim()) errors.name = "Unit name is required.";
  return errors;
}
