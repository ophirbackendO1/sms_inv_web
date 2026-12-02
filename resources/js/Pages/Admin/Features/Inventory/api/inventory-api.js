import { inventoryCategories } from "../../../Database/inventoryCategories";
import { inventoryUnits } from "../../../Database/inventoryUnits";
import { inventoryProducts } from "../../../Database/inventoryProducts";
import { inventoryTransactions } from "../../../Database/inventoryTransactions";
import { DEFAULT_DASHBOARD_DATE } from "../libs/constants";
import {
  calculateSellingPrice,
  currentTimestamp,
  deriveMarginFromPrices,
  getStockStatus,
  isLowStock,
  nextId,
  nextSequentialCode,
} from "../libs/utils";

const delay = () => new Promise((resolve) => setTimeout(resolve, 200));

function findCategory(categoryId) {
  return inventoryCategories.find((c) => Number(c.id) === Number(categoryId)) ?? null;
}

function findProduct(productId) {
  return inventoryProducts.find((p) => Number(p.id) === Number(productId)) ?? null;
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
