import { inventoryCategories } from "../../../Database/inventoryCategories";
import { inventoryUnits } from "../../../Database/inventoryUnits";
import { inventoryProducts } from "../../../Database/inventoryProducts";
import { inventoryPurchaseOrders } from "../../../Database/inventoryPurchaseOrders";
import { inventorySalesOrders } from "../../../Database/inventorySalesOrders";
import { inventorySuppliers } from "../../../Database/inventorySuppliers";
import { inventoryStockAdjustments } from "../../../Database/inventoryStockAdjustments";
import { inventoryTransactions } from "../../../Database/inventoryTransactions";
import {
  ADJUSTMENT_REASONS,
  DEFAULT_DASHBOARD_DATE,
  DEFAULT_REPORT_MONTH,
  DEFAULT_REPORT_MONTH_NUMBER,
  DEFAULT_REPORT_YEAR,
} from "../libs/constants";
import {
  calculateSellingPrice,
  currentTimestamp,
  deriveMarginFromPrices,
  getStockStatus,
  isLowStock,
  nextId,
  nextPurchaseOrderNumber,
  nextSequentialCode,
  nextStockAdjustmentNumber,
} from "../libs/utils";

const delay = () => new Promise((resolve) => setTimeout(resolve, 200));

function findCategory(categoryId) {
  return inventoryCategories.find((c) => Number(c.id) === Number(categoryId)) ?? null;
}

function findProduct(productId) {
  return inventoryProducts.find((p) => Number(p.id) === Number(productId)) ?? null;
}

function findSupplier(supplierId) {
  return inventorySuppliers.find((s) => Number(s.id) === Number(supplierId)) ?? null;
}

function findUnitName(unitCode) {
  const code = String(unitCode ?? "").trim().toLowerCase();
  const unit = inventoryUnits.find((u) => u.code.toLowerCase() === code);
  return unit?.name ?? (unitCode || "-");
}

function enrichProduct(product) {
  const category = findCategory(product.category_id);
  const stockStatus = getStockStatus(product.stock, product.min_limit);
  const derivedMargin = deriveMarginFromPrices(
    product.cost_price,
    product.selling_price
  );
  return {
    ...product,
    barcode: product.barcode ?? "",
    image: product.image ?? "",
    margin_type: product.margin_type ?? derivedMargin.margin_type,
    margin_value: product.margin_value ?? Number(derivedMargin.margin_value),
    category,
    category_name: category?.name ?? "Uncategorized",
    stock_status: stockStatus,
    inventory_value: Number(product.stock) * Number(product.cost_price),
  };
}

function matchesKeyword(fields, keyword) {
  const query = String(keyword ?? "").trim().toLowerCase();
  if (!query) return true;
  return fields.some((value) => String(value ?? "").toLowerCase().includes(query));
}

export async function getInventoryDashboard({
  date = DEFAULT_DASHBOARD_DATE,
  categoryId = "all",
} = {}) {
  await delay();

  const selectedDate = date || DEFAULT_DASHBOARD_DATE;
  const monthPrefix = selectedDate.slice(0, 7);

  const todaysSale = inventoryTransactions
    .filter((tx) => tx.type === "SO_SALE" && tx.date === selectedDate)
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const monthlyRevenue = inventoryTransactions
    .filter((tx) => tx.type === "SO_SALE" && String(tx.date).startsWith(monthPrefix))
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  const inventoryValue = inventoryProducts.reduce(
    (sum, item) => sum + Number(item.stock) * Number(item.cost_price),
    0
  );

  const allLowStock = inventoryProducts.filter(isLowStock).map(enrichProduct);
  const filteredLowStock =
    categoryId === "all"
      ? allLowStock
      : allLowStock.filter((item) => Number(item.category_id) === Number(categoryId));

  const recentTransactions = [...inventoryTransactions]
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .slice(0, 6)
    .map((tx) => {
      const product = findProduct(tx.product_id);
      return {
        ...tx,
        product_name: product?.name ?? tx.title,
        product_sku: product?.sku ?? "",
      };
    });

  return {
    date: selectedDate,
    summary: {
      todaysSale,
      monthlyRevenue,
      inventoryValue,
      totalItems: inventoryProducts.length,
      lowStockCount: allLowStock.length,
    },
    categories: [...inventoryCategories],
    lowStockItems: filteredLowStock,
    recentTransactions,
  };
}

export async function getCategories(params = {}) {
  await delay();
  const search = typeof params === "string" ? params : params?.search ?? "";
  return inventoryCategories
    .map((cat) => {
      const items = inventoryProducts.filter((p) => Number(p.category_id) === Number(cat.id));
      return {
        ...cat,
        product_count: items.length,
        total_stock: items.reduce((sum, item) => sum + Number(item.stock), 0),
      };
    })
    .filter((cat) => matchesKeyword([cat.code, cat.name, cat.description], search));
}

export async function getCategoryById(id) {
  await delay();
  return findCategory(id);
}

export async function storeCategory(payload) {
  await delay();
  const category = {
    id: nextId(inventoryCategories),
    code: payload.code
      ? String(payload.code).trim().toUpperCase()
      : nextSequentialCode(inventoryCategories, "code", "CAT-", 4),
    name: String(payload.name).trim(),
    description: String(payload.description ?? "").trim(),
    created_at: currentTimestamp(),
  };
  inventoryCategories.push(category);
  return category;
}

export async function updateCategory(id, payload) {
  await delay();
  const index = inventoryCategories.findIndex((c) => Number(c.id) === Number(id));
  if (index === -1) throw new Error("Category not found.");
  inventoryCategories[index] = {
    ...inventoryCategories[index],
    code: payload.code
      ? String(payload.code).trim().toUpperCase()
      : inventoryCategories[index].code,
    name: String(payload.name).trim(),
    description: String(payload.description ?? "").trim(),
  };
  return inventoryCategories[index];
}

export async function destroyCategory(id) {
  await delay();
  if (inventoryProducts.some((p) => Number(p.category_id) === Number(id))) {
    throw new Error("Cannot delete a category that still has products assigned.");
  }
  const index = inventoryCategories.findIndex((c) => Number(c.id) === Number(id));
  if (index === -1) throw new Error("Category not found.");
  inventoryCategories.splice(index, 1);
  return true;
}

export async function getUnits(params = {}) {
  await delay();
  const search = typeof params === "string" ? params : params?.search ?? "";
  return inventoryUnits
    .map((unit) => ({
      ...unit,
      product_count: inventoryProducts.filter((p) => p.unit === unit.code).length,
    }))
    .filter((unit) => matchesKeyword([unit.code, unit.name], search));
}

export async function getUnitById(id) {
  await delay();
  return inventoryUnits.find((u) => Number(u.id) === Number(id)) ?? null;
}

export async function storeUnit(payload) {
  await delay();
  const code = String(payload.code).trim().toLowerCase();
  if (inventoryUnits.some((u) => u.code.toLowerCase() === code)) {
    throw new Error(`Unit code "${code}" already exists.`);
  }
  const unit = {
    id: nextId(inventoryUnits),
    code,
    name: String(payload.name).trim(),
    created_at: currentTimestamp(),
  };
  inventoryUnits.push(unit);
  return unit;
}

export async function updateUnit(id, payload) {
  await delay();
  const index = inventoryUnits.findIndex((u) => Number(u.id) === Number(id));
  if (index === -1) throw new Error("Unit not found.");
  const previousCode = inventoryUnits[index].code;
  const nextCode = String(payload.code).trim().toLowerCase();
  if (
    inventoryUnits.some(
      (u) => Number(u.id) !== Number(id) && u.code.toLowerCase() === nextCode
    )
  ) {
    throw new Error(`Unit code "${nextCode}" already exists.`);
  }
  inventoryUnits[index] = {
    ...inventoryUnits[index],
    code: nextCode,
    name: String(payload.name).trim(),
  };
  if (previousCode !== nextCode) {
    inventoryProducts.forEach((p) => {
      if (p.unit === previousCode) p.unit = nextCode;
    });
  }
  return inventoryUnits[index];
}

export async function destroyUnit(id) {
  await delay();
  const unit = inventoryUnits.find((u) => Number(u.id) === Number(id));
  if (!unit) throw new Error("Unit not found.");
  if (inventoryProducts.some((p) => p.unit === unit.code)) {
    throw new Error("Cannot delete a unit of measure currently used by products.");
  }
  const index = inventoryUnits.findIndex((u) => Number(u.id) === Number(id));
  inventoryUnits.splice(index, 1);
  return true;
}

export async function getProducts({
  search = "",
  categoryId = "all",
  stockStatus = "all",
} = {}) {
  await delay();
  return inventoryProducts
    .map(enrichProduct)
    .filter((p) => (categoryId === "all" ? true : Number(p.category_id) === Number(categoryId)))
    .filter((p) => (stockStatus === "all" ? true : p.stock_status === stockStatus))
    .filter((p) =>
      matchesKeyword([p.sku, p.name, p.barcode, p.category_name, p.unit], search)
    );
}

export async function getProductById(id) {
  await delay();
  const product = findProduct(id);
  return product ? enrichProduct(product) : null;
}

export async function getNextProductSku() {
  return nextSequentialCode(inventoryProducts, "sku", "PRD-", 5);
}

function buildProductPayload(payload) {
  const costPrice = Number(payload.cost_price);
  const marginType = payload.margin_type || "percentage";
  const marginValue =
    payload.margin_value !== undefined && payload.margin_value !== ""
      ? Number(payload.margin_value)
      : null;
  const sellingPrice =
    marginValue !== null
      ? calculateSellingPrice(costPrice, marginType, marginValue)
      : Number(payload.selling_price ?? 0);

  return {
    sku: String(payload.sku).trim().toUpperCase(),
    barcode: String(payload.barcode ?? "").trim(),
    name: String(payload.name).trim(),
    category_id: Number(payload.category_id),
    unit: String(payload.unit).trim(),
    stock: Number(payload.stock),
    min_limit: Number(payload.min_limit),
    cost_price: costPrice,
    margin_type: marginType,
    margin_value:
      marginValue !== null
        ? marginValue
        : Number(deriveMarginFromPrices(costPrice, sellingPrice).margin_value),
    selling_price: sellingPrice,
    image: payload.image ?? "",
  };
}

export async function storeProduct(payload) {
  await delay();
  const product = {
    id: nextId(inventoryProducts),
    ...buildProductPayload(payload),
  };
  inventoryProducts.unshift(product);
  return enrichProduct(product);
}

export async function updateProduct(id, payload) {
  await delay();
  const index = inventoryProducts.findIndex((p) => Number(p.id) === Number(id));
  if (index === -1) throw new Error("Product not found.");
  inventoryProducts[index] = {
    ...inventoryProducts[index],
    ...buildProductPayload(payload),
  };
  return enrichProduct(inventoryProducts[index]);
}

export async function destroyProduct(id) {
  await delay();
  const index = inventoryProducts.findIndex((p) => Number(p.id) === Number(id));
  if (index === -1) throw new Error("Product not found.");
  inventoryProducts.splice(index, 1);
  return true;
}

export async function getSuppliers(params = {}) {
  await delay();
  const search = typeof params === "string" ? params : params?.search ?? "";
  return inventorySuppliers
    .map((supplier) => ({ ...supplier }))
    .filter((supplier) =>
      matchesKeyword(
        [supplier.code, supplier.name, supplier.phone, supplier.email, supplier.address],
        search
      )
    );
}

export async function getSupplierById(id) {
  await delay();
  return findSupplier(id);
}

export async function storeSupplier(payload) {
  await delay();
  const supplier = {
    id: nextId(inventorySuppliers),
    code: payload.code
      ? String(payload.code).trim().toUpperCase()
      : nextSequentialCode(inventorySuppliers, "code", "SUP-", 4),
    name: String(payload.name).trim(),
    phone: String(payload.phone).trim(),
    email: String(payload.email ?? "").trim(),
    address: String(payload.address ?? "").trim(),
    created_at: currentTimestamp(),
  };
  inventorySuppliers.push(supplier);
  return supplier;
}

export async function updateSupplier(id, payload) {
  await delay();
  const index = inventorySuppliers.findIndex((s) => Number(s.id) === Number(id));
  if (index === -1) throw new Error("Supplier not found.");
  inventorySuppliers[index] = {
    ...inventorySuppliers[index],
    code: payload.code
      ? String(payload.code).trim().toUpperCase()
      : inventorySuppliers[index].code,
    name: String(payload.name).trim(),
    phone: String(payload.phone).trim(),
    email: String(payload.email ?? "").trim(),
    address: String(payload.address ?? "").trim(),
  };
  return inventorySuppliers[index];
}

export async function destroySupplier(id) {
  await delay();
  const index = inventorySuppliers.findIndex((s) => Number(s.id) === Number(id));
  if (index === -1) throw new Error("Supplier not found.");
  inventorySuppliers.splice(index, 1);
  return true;
}

function enrichPurchaseOrder(order) {
  const supplier = findSupplier(order.supplier_id);
  const items = (order.items ?? []).map((item) => {
    const product = findProduct(item.product_id);
    const quantity = Number(item.quantity) || 0;
    const unitCost = Number(item.unit_cost) || 0;
    return {
      ...item,
      product_id: Number(item.product_id),
      product_name: product?.name ?? item.product_name ?? "Unknown Product",
      sku: product?.sku ?? item.sku ?? "-",
      current_stock: Number(product?.stock ?? 0),
      product_image: product?.image ?? "",
      unit: item.unit || product?.unit || "pcs",
      quantity,
      unit_cost: unitCost,
      subtotal: quantity * unitCost,
    };
  });

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    ...order,
    supplier,
    supplier_name: supplier?.name ?? "Unknown Supplier",
    items,
    item_count: items.length,
    total_quantity: totalQuantity,
    total_amount: totalAmount,
  };
}

function applyPurchaseOrderReceipt(order, receivedAt) {
  (order.items ?? []).forEach((item) => {
    const product = findProduct(item.product_id);
    const quantity = Number(item.quantity) || 0;
    const unitCost = Number(item.unit_cost) || 0;

    if (product) {
      product.stock = Number(product.stock ?? 0) + quantity;
    }

    inventoryTransactions.push({
      id: nextId(inventoryTransactions),
      type: "PO_RECEIVE",
      reference_no: order.po_number,
      product_id: Number(item.product_id),
      title: product?.name ?? item.product_name ?? "Purchase Receipt",
      quantity,
      amount: quantity * unitCost,
      date: order.order_date,
      created_at: receivedAt,
    });
  });
}

export async function getPurchaseOrders({
  search = "",
  status = "all",
  date = "",
  supplierId = "all",
} = {}) {
  await delay();
  return inventoryPurchaseOrders
    .map(enrichPurchaseOrder)
    .filter((po) => (status === "all" ? true : po.status === status))
    .filter((po) => (!date ? true : po.order_date === date))
    .filter((po) =>
      supplierId === "all" ? true : Number(po.supplier_id) === Number(supplierId)
    )
    .filter((po) =>
      matchesKeyword(
        [
          po.po_number,
          po.supplier_name,
          ...po.items.map((item) => item.product_name),
          ...po.items.map((item) => item.sku),
        ],
        search
      )
    )
    .sort((a, b) => {
      const timeCompare = String(b.created_at).localeCompare(String(a.created_at));
      return timeCompare !== 0 ? timeCompare : Number(b.id) - Number(a.id);
    });
}

export async function getPurchaseOrderById(id) {
  await delay();
  const order = inventoryPurchaseOrders.find((po) => Number(po.id) === Number(id));
  return order ? enrichPurchaseOrder(order) : null;
}

export async function storePurchaseOrder(payload) {
  await delay();
  const orderDate = payload.order_date || DEFAULT_DASHBOARD_DATE;
  const status = payload.status === "received" ? "received" : "draft";
  const createdAt = currentTimestamp();
  const receivedAt = status === "received" ? createdAt : null;

  const order = {
    id: nextId(inventoryPurchaseOrders),
    po_number: nextPurchaseOrderNumber(inventoryPurchaseOrders, orderDate),
    supplier_id: Number(payload.supplier_id),
    order_date: orderDate,
    status,
    created_at: createdAt,
    received_at: receivedAt,
    cancelled_at: null,
    items: (payload.items ?? []).map((item) => ({
      product_id: Number(item.product_id),
      unit: String(item.unit || "pcs").trim(),
      quantity: Number(item.quantity) || 1,
      unit_cost: Number(item.unit_cost) || 0,
    })),
  };

  inventoryPurchaseOrders.push(order);
  if (status === "received") {
    applyPurchaseOrderReceipt(order, receivedAt);
  }

  return enrichPurchaseOrder(order);
}

export async function receivePurchaseOrder(id) {
  await delay();
  const order = inventoryPurchaseOrders.find((po) => Number(po.id) === Number(id));
  if (!order) throw new Error("Purchase order not found.");
  if (order.status !== "draft") {
    throw new Error("Only draft purchase orders can be marked as received.");
  }

  const receivedAt = currentTimestamp();
  order.status = "received";
  order.received_at = receivedAt;
  applyPurchaseOrderReceipt(order, receivedAt);

  return enrichPurchaseOrder(order);
}

export async function cancelPurchaseOrder(id) {
  await delay();
  const order = inventoryPurchaseOrders.find((po) => Number(po.id) === Number(id));
  if (!order) throw new Error("Purchase order not found.");
  if (order.status !== "draft") {
    throw new Error("Only draft purchase orders can be cancelled.");
  }

  order.status = "cancelled";
  order.cancelled_at = currentTimestamp();

  return enrichPurchaseOrder(order);
}

function getAdjustmentReasonLabel(reason) {
  return (
    ADJUSTMENT_REASONS.find((item) => item.value === reason)?.label ??
    (reason || "-")
  );
}

function enrichStockAdjustment(adjustment) {
  const items = (adjustment.items ?? []).map((item) => {
    const product = findProduct(item.product_id);
    const previousStock = Number(item.previous_stock ?? product?.stock ?? 0);
    const countedQty = Number(item.counted_qty ?? 0);
    const difference =
      item.difference !== undefined
        ? Number(item.difference)
        : countedQty - previousStock;
    const unitCost = Number(item.unit_cost ?? product?.cost_price ?? 0);

    return {
      ...item,
      product_id: Number(item.product_id),
      product_name: product?.name ?? item.product_name ?? "Unknown Product",
      sku: product?.sku ?? item.sku ?? "-",
      product_image: product?.image ?? "",
      unit: item.unit || product?.unit || "pcs",
      previous_stock: previousStock,
      counted_qty: countedQty,
      difference,
      unit_cost: unitCost,
      subtotal: Math.abs(difference) * unitCost,
    };
  });

  const netDifference = items.reduce((sum, item) => sum + item.difference, 0);

  return {
    ...adjustment,
    reason_label: getAdjustmentReasonLabel(adjustment.reason),
    items,
    item_count: items.length,
    net_difference: netDifference,
  };
}

export async function getStockAdjustments({
  search = "",
  reason = "all",
  date = "",
} = {}) {
  await delay();
  return inventoryStockAdjustments
    .map(enrichStockAdjustment)
    .filter((adj) => (reason === "all" ? true : adj.reason === reason))
    .filter((adj) => (!date ? true : adj.adjustment_date === date))
    .filter((adj) =>
      matchesKeyword(
        [
          adj.adjustment_number,
          adj.reason,
          adj.reason_label,
          adj.notes,
          ...adj.items.map((item) => item.product_name),
          ...adj.items.map((item) => item.sku),
        ],
        search
      )
    )
    .sort((a, b) => {
      const timeCompare = String(b.created_at).localeCompare(String(a.created_at));
      return timeCompare !== 0 ? timeCompare : Number(b.id) - Number(a.id);
    });
}

export async function getStockAdjustmentById(id) {
  await delay();
  const adjustment = inventoryStockAdjustments.find(
    (adj) => Number(adj.id) === Number(id)
  );
  return adjustment ? enrichStockAdjustment(adjustment) : null;
}

export async function storeStockAdjustment(payload) {
  await delay();
  const adjustmentDate = payload.adjustment_date || DEFAULT_DASHBOARD_DATE;
  const createdAt = currentTimestamp();
  const adjustmentNumber = nextStockAdjustmentNumber(
    inventoryStockAdjustments,
    adjustmentDate
  );

  const items = (payload.items ?? []).map((item) => {
    const product = findProduct(item.product_id);
    const previousStock = Number(product?.stock ?? item.current_stock ?? 0);
    const countedQty = Number(item.counted_qty ?? 0);
    const difference = countedQty - previousStock;
    const unitCost = Number(item.unit_cost ?? product?.cost_price ?? 0);

    if (product) {
      product.stock = countedQty;
    }

    if (difference !== 0) {
      inventoryTransactions.push({
        id: nextId(inventoryTransactions),
        type: "ADJUSTMENT",
        reference_no: adjustmentNumber,
        product_id: Number(item.product_id),
        title: product?.name ?? item.product_name ?? "Stock Adjustment",
        quantity: difference,
        amount: Math.abs(difference) * unitCost,
        date: adjustmentDate,
        created_at: createdAt,
      });
    }

    return {
      product_id: Number(item.product_id),
      unit: String(item.unit || product?.unit || "pcs").trim(),
      previous_stock: previousStock,
      counted_qty: countedQty,
      difference,
      unit_cost: unitCost,
    };
  });

  const adjustment = {
    id: nextId(inventoryStockAdjustments),
    adjustment_number: adjustmentNumber,
    adjustment_date: adjustmentDate,
    reason: String(payload.reason).trim(),
    status: "approved",
    notes: String(payload.notes ?? "").trim(),
    created_at: createdAt,
    items,
  };

  inventoryStockAdjustments.push(adjustment);
  return enrichStockAdjustment(adjustment);
}

export async function getSalesReport({
  customer = "all",
  categoryId = "all",
  period = "daily",
  date = DEFAULT_DASHBOARD_DATE,
  month = DEFAULT_REPORT_MONTH,
  year = DEFAULT_REPORT_YEAR,
} = {}) {
  await delay();

  const customers = Array.from(
    new Set(
      inventorySalesOrders
        .map((order) => String(order.customer_name ?? "").trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  const rows = inventorySalesOrders
    .flatMap((order) =>
      (order.items ?? []).map((item, idx) => {
        const product = findProduct(item.product_id);
        const category = product ? findCategory(product.category_id) : null;
        const soldQty = Number(item.sold_qty) || 0;
        const returnQty = Number(item.return_qty) || 0;
        const netSold = Math.max(0, soldQty - returnQty);
        const unitPrice = Number(item.unit_price ?? product?.selling_price ?? 0);

        return {
          row_key: `${order.id}-${idx}-${item.product_id}`,
          order_id: order.id,
          order_date: order.order_date,
          customer_name: order.customer_name,
          so_number: order.so_number,
          product_id: Number(item.product_id),
          product_name: product?.name ?? item.product_name ?? "Unknown Product",
          category_id: product?.category_id ?? null,
          category_name: category?.name ?? "Uncategorized",
          sold_qty: soldQty,
          return_qty: returnQty,
          net_sold: netSold,
          unit_price: unitPrice,
          sale_amount: netSold * unitPrice,
        };
      })
    )
    .filter((row) => {
      if (period === "daily") {
        return !date || row.order_date === date;
      }
      if (period === "monthly") {
        return !month || String(row.order_date).startsWith(month);
      }
      if (period === "yearly") {
        return !year || String(row.order_date).startsWith(year);
      }
      return true;
    })
    .filter((row) => (customer === "all" ? true : row.customer_name === customer))
    .filter((row) =>
      categoryId === "all" ? true : Number(row.category_id) === Number(categoryId)
    )
    .sort((a, b) => {
      const dateCompare = String(b.order_date).localeCompare(String(a.order_date));
      return dateCompare !== 0 ? dateCompare : Number(b.order_id) - Number(a.order_id);
    });

  const totalSaleAmount = rows.reduce((sum, row) => sum + row.sale_amount, 0);

  return {
    rows,
    total_sale_amount: totalSaleAmount,
    customers,
  };
}

export async function getPurchaseReport({
  supplierId = "all",
  month = DEFAULT_REPORT_MONTH_NUMBER,
  year = DEFAULT_REPORT_YEAR,
} = {}) {
  await delay();

  const receivedOrders = inventoryPurchaseOrders.filter(
    (order) => order.status === "received"
  );

  const years = Array.from(
    new Set([
      DEFAULT_REPORT_YEAR,
      "2025",
      ...receivedOrders
        .map((order) => String(order.order_date ?? "").slice(0, 4))
        .filter((y) => /^\d{4}$/.test(y)),
    ])
  ).sort((a, b) => b.localeCompare(a));

  const rows = receivedOrders
    .filter((order) =>
      supplierId === "all"
        ? true
        : Number(order.supplier_id) === Number(supplierId)
    )
    .filter((order) => {
      const [orderYear, orderMonth] = String(order.order_date ?? "").split("-");
      if (year && year !== "all" && orderYear !== String(year)) {
        return false;
      }
      if (
        month &&
        month !== "all" &&
        orderMonth !== String(month).padStart(2, "0")
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateCompare = String(b.order_date).localeCompare(String(a.order_date));
      if (dateCompare !== 0) return dateCompare;
      const timeCompare = String(b.created_at).localeCompare(String(a.created_at));
      return timeCompare !== 0 ? timeCompare : Number(b.id) - Number(a.id);
    })
    .flatMap((order) => {
      const supplier = findSupplier(order.supplier_id);
      return (order.items ?? []).map((item, idx) => {
        const product = findProduct(item.product_id);
        const unitCode = item.unit || product?.unit || "pcs";
        const quantity = Number(item.quantity) || 0;
        const unitCost = Number(item.unit_cost) || 0;

        return {
          row_key: `${order.id}-${idx}-${item.product_id}`,
          order_id: order.id,
          po_number: order.po_number,
          order_date: order.order_date,
          supplier_id: Number(order.supplier_id),
          supplier_name: supplier?.name ?? "Unknown Supplier",
          product_id: Number(item.product_id),
          sku: product?.sku ?? item.sku ?? "-",
          product_name: product?.name ?? item.product_name ?? "Unknown Product",
          product_image: product?.image ?? "",
          unit: unitCode,
          unit_name: findUnitName(unitCode),
          quantity,
          stock_in_hand: Number(product?.stock ?? 0),
          unit_cost: unitCost,
          subtotal: quantity * unitCost,
        };
      });
    });

  const totalAmount = rows.reduce((sum, row) => sum + row.subtotal, 0);

  return {
    rows,
    total_amount: totalAmount,
    years,
  };
}
