import { formatCurrency } from "../../../lib/utils";
import { REPORT_MONTH_OPTIONS } from "./constants";

export { formatCurrency };

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString("en-US");
}

function findMonthOption(month) {
  return REPORT_MONTH_OPTIONS.find(
    (item) => item.value === String(month).padStart(2, "0")
  );
}

export function formatShortDate(dateStr) {
  if (!dateStr) return "-";
  const [year, month, day] = String(dateStr).split("-");
  if (!year || !month || !day) return dateStr;
  const monthEntry = findMonthOption(month);
  return monthEntry ? `${day} ${monthEntry.shortLabel} ${year}` : dateStr;
}

export function formatMonthYearLabel(monthStr) {
  if (!monthStr) return "-";
  const [year, month] = String(monthStr).split("-");
  if (!year || !month) return monthStr;
  const monthEntry = findMonthOption(month);
  return monthEntry ? `${monthEntry.label} ${year}` : monthStr;
}

export function formatSpacedDate(dateStr) {
  if (!dateStr) return "-";
  const [year, month, day] = String(dateStr).split("-");
  if (!year || !month || !day) return dateStr;
  return `${day} / ${month} / ${year}`;
}

export function formatDashDate(dateStr) {
  if (!dateStr) return "-";
  const [year, month, day] = String(dateStr).split("-");
  if (!year || !month || !day) return dateStr;
  return `${day}-${month}-${year}`;
}

export function nextPurchaseOrderNumber(orders, orderDate) {
  const compactDate = String(orderDate || "2026-11-30").replaceAll("-", "");
  const maxNum = orders.reduce((max, item) => {
    const match = String(item?.po_number ?? "").match(/(\d+)$/);
    return Math.max(max, match ? Number(match[1]) : 0);
  }, 0);
  return `PO-${compactDate}-${String(maxNum + 1).padStart(4, "0")}`;
}

export function nextStockAdjustmentNumber(adjustments, adjustmentDate) {
  const compactDate = String(adjustmentDate || "2026-11-30").replaceAll("-", "");
  const maxNum = adjustments.reduce((max, item) => {
    const match = String(item?.adjustment_number ?? "").match(/(\d+)$/);
    return Math.max(max, match ? Number(match[1]) : 0);
  }, 0);
  return `ADJ-${compactDate}-${String(maxNum + 1).padStart(4, "0")}`;
}

export function formatSignedDifference(difference) {
  const num = Number(difference);
  if (!Number.isFinite(num) || num === 0) return "0";
  return num > 0 ? `+${num}` : String(num);
}

export function calculateItemDifference(countedQty, currentStock) {
  if (countedQty === "" || countedQty === null || countedQty === undefined) {
    return 0;
  }
  const counted = Number(countedQty);
  const current = Number(currentStock ?? 0);
  if (!Number.isFinite(counted) || !Number.isFinite(current)) return 0;
  return counted - current;
}

export function downloadCsv(filename, headers, rows) {
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [headers, ...rows]
    .map((row) => row.map(escape).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getStockStatus(stock, minLimit) {
  const qty = Number(stock ?? 0);
  const limit = Number(minLimit ?? 0);
  if (qty <= 0) return "out_of_stock";
  if (qty <= limit) return "low_stock";
  return "in_stock";
}

export function isLowStock(product) {
  return Number(product?.stock ?? 0) <= Number(product?.min_limit ?? 0);
}

export function nextSequentialCode(items, field, prefix, padLength = 4) {
  const maxNum = items.reduce((max, item) => {
    const match = String(item?.[field] ?? "").match(/(\d+)$/);
    return Math.max(max, match ? Number(match[1]) : 0);
  }, 0);
  return `${prefix}${String(maxNum + 1).padStart(padLength, "0")}`;
}

export function nextId(items) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

export function calculateSellingPrice(costPrice, marginType, marginValue) {
  const cost = Number(costPrice) || 0;
  const margin = Number(marginValue) || 0;
  if (marginType === "fixed") {
    return Math.max(0, Math.round(cost + margin));
  }
  return Math.max(0, Math.round(cost + (cost * margin) / 100));
}

export function deriveMarginFromPrices(costPrice, sellingPrice) {
  const cost = Number(costPrice) || 0;
  const sell = Number(sellingPrice) || 0;
  if (cost <= 0) {
    return { margin_type: "fixed", margin_value: String(Math.max(0, sell)) };
  }
  const pct = Number((((sell - cost) / cost) * 100).toFixed(2));
  return { margin_type: "percentage", margin_value: String(Math.max(0, pct)) };
}

export function currentTimestamp() {
  const now = new Date();
  const datePart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const timePart = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  return `${datePart} ${timePart}`;
}

export function formatCreatedTimestamp(timestamp) {
  if (!timestamp) return "-";
  const [datePart, timePart = "00:00:00"] = String(timestamp).split(" ");
  const [year, month, day] = datePart.split("-");
  const [hourStr, minuteStr = "00"] = timePart.split(":");
  if (!year || !month || !day) return timestamp;
  const hour24 = Number(hourStr);
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${day}-${month}-${year}  ${hour12}:${minuteStr} ${period}`;
}
