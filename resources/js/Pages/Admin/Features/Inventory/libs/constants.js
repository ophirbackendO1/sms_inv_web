export const DEFAULT_DASHBOARD_DATE = "2026-11-30";

export const PRODUCT_UNITS = ["pcs", "set", "pack", "box", "ream"];

export const MARGIN_TYPES = [
  { value: "percentage", label: "Percentage %" },
  { value: "fixed", label: "Fixed Amount" },
];

export const INVENTORY_SUBMENUS = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/admin/inventory",
  },
  {
    key: "catalog",
    label: "Catalog & Inventory",
    matchPrefixes: [
      "/admin/inventory/categories",
      "/admin/inventory/units",
      "/admin/inventory/products",
    ],
    items: [
      {
        key: "categories",
        label: "Categories",
        description: "Organize products into categories",
        href: "/admin/inventory/categories",
      },
      {
        key: "units",
        label: "Units of Measure",
        description: "Configure item packaging and counting units",
        href: "/admin/inventory/units",
      },
      {
        key: "products",
        label: "Products",
        description: "Manage items, SKUs, pricing, and limits",
        href: "/admin/inventory/products",
      },
    ],
  },
  {
    key: "suppliers",
    label: "Suppliers",
  },
  {
    key: "purchasing",
    label: "Purchasing",
  },
  {
    key: "adjustments",
    label: "Stock Adjustments",
  },
  {
    key: "reports",
    label: "Reports",
    hasCaret: true,
  },
];

export const EMPTY_PRODUCT_FORM = {
  sku: "",
  barcode: "",
  name: "",
  category_id: "",
  unit: "pcs",
  stock: "0",
  min_limit: "10",
  cost_price: "0",
  margin_type: "percentage",
  margin_value: "0",
  selling_price: "0",
  image: "",
};

export const EMPTY_PRODUCT_ERRORS = {
  sku: "",
  name: "",
  category_id: "",
  unit: "",
  stock: "",
  min_limit: "",
  cost_price: "",
  margin_value: "",
};

export const EMPTY_CATEGORY_FORM = {
  name: "",
  description: "",
};

export const EMPTY_CATEGORY_ERRORS = {
  name: "",
  description: "",
};

export const EMPTY_UNIT_FORM = {
  name: "",
  code: "",
};

export const EMPTY_UNIT_ERRORS = {
  name: "",
  code: "",
};

export const STATUS_BADGE_MAP = {
  in_stock: {
    label: "In Stock",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  low_stock: {
    label: "Low Stock",
    className: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  out_of_stock: {
    label: "Out of Stock",
    className: "bg-red-500/15 text-red-700 dark:text-red-400",
  },
  PO_RECEIVE: {
    label: "PO_RECEIVE",
    className: "border border-border bg-muted/60 text-muted-foreground",
  },
  ADJUSTMENT: {
    label: "ADJUSTMENT",
    className: "border border-border bg-muted/60 text-muted-foreground",
  },
  SO_SALE: {
    label: "SO_SALE",
    className: "border border-border bg-muted/60 text-muted-foreground",
  },
};
