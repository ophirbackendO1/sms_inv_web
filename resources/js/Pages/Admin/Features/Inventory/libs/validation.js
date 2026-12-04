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

export function validateSupplierForm(form) {
  const errors = {};
  if (!String(form.name ?? "").trim()) errors.name = "Supplier name is required.";
  if (!String(form.phone ?? "").trim()) errors.phone = "Phone number is required.";
  const email = String(form.email ?? "").trim();
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  return errors;
}

export function validatePurchaseOrderForm(form) {
  const errors = {};
  if (!form.supplier_id) errors.supplier_id = "Supplier is required.";
  if (!String(form.order_date ?? "").trim()) {
    errors.order_date = "Reference date is required.";
  }
  if (!String(form.status ?? "").trim()) {
    errors.status = "Status is required.";
  }

  const items = Array.isArray(form.items) ? form.items : [];
  if (items.length === 0) {
    errors.items = "Please add at least one product to this purchase order.";
  } else {
    const itemErrors = {};
    items.forEach((item) => {
      const entry = {};
      if (!String(item.unit ?? "").trim()) {
        entry.unit = "UOM is required.";
      }
      const qtyErr = validatePositiveOrZeroNumber(item.quantity, "Quantity", false);
      if (qtyErr) entry.quantity = qtyErr;

      const costErr = validatePositiveOrZeroNumber(item.unit_cost, "Unit cost", true);
      if (costErr) entry.unit_cost = costErr;

      if (Object.keys(entry).length > 0) {
        itemErrors[item.product_id] = entry;
      }
    });
    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  return errors;
}

export function validateStockAdjustmentForm(form) {
  const errors = {};
  if (!String(form.reason ?? "").trim()) {
    errors.reason = "Reason is required.";
  }

  const items = Array.isArray(form.items) ? form.items : [];
  if (items.length === 0) {
    errors.items = "Please add at least one product to this stock adjustment.";
  } else {
    const itemErrors = {};
    items.forEach((item) => {
      const entry = {};
      if (!String(item.unit ?? "").trim()) {
        entry.unit = "UOM is required.";
      }
      const qtyErr = validatePositiveOrZeroNumber(
        item.counted_qty,
        "Quantity",
        true
      );
      if (qtyErr) entry.counted_qty = qtyErr;

      const costErr = validatePositiveOrZeroNumber(
        item.unit_cost,
        "Unit cost",
        true
      );
      if (costErr) entry.unit_cost = costErr;

      if (Object.keys(entry).length > 0) {
        itemErrors[item.product_id] = entry;
      }
    });

    if (Object.keys(itemErrors).length > 0) {
      errors.itemErrors = itemErrors;
    }
  }

  return errors;
}
