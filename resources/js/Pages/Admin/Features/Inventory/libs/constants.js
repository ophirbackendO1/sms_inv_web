export const DEFAULT_DASHBOARD_DATE = "2026-11-30";
export const DEFAULT_REPORT_MONTH = "2026-11";
export const DEFAULT_REPORT_YEAR = "2026";
export const DEFAULT_REPORT_MONTH_NUMBER = "11";

export const SALES_REPORT_PERIODS = [
  { value: "daily", label: "Daily Sales" },
  { value: "monthly", label: "Monthly Sales" },
  { value: "yearly", label: "Yearly Sales" },
];

export const REPORT_MONTH_OPTIONS = [
  { value: "01", label: "January", shortLabel: "Jan" },
  { value: "02", label: "February", shortLabel: "Feb" },
  { value: "03", label: "March", shortLabel: "Mar" },
  { value: "04", label: "April", shortLabel: "Apr" },
  { value: "05", label: "May", shortLabel: "May" },
  { value: "06", label: "June", shortLabel: "Jun" },
  { value: "07", label: "July", shortLabel: "Jul" },
  { value: "08", label: "August", shortLabel: "Aug" },
  { value: "09", label: "September", shortLabel: "Sep" },
  { value: "10", label: "October", shortLabel: "Oct" },
  { value: "11", label: "November", shortLabel: "Nov" },
  { value: "12", label: "December", shortLabel: "Dec" },
];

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
    href: "/admin/inventory/suppliers",
  },
  {
    key: "purchasing",
    label: "Purchasing",
    href: "/admin/inventory/purchasing",
  },
  {
    key: "adjustments",
    label: "Stock Adjustments",
    href: "/admin/inventory/adjustments",
  },
  {
    key: "reports",
    label: "Reports",
    matchPrefixes: ["/admin/inventory/reports"],
    items: [
      {
        key: "sales-report",
        label: "Sales Report",
        href: "/admin/inventory/reports/sales",
      },
      {
        key: "purchase-report",
        label: "Purchase Report",
        href: "/admin/inventory/reports/purchase",
      },
    ],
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

export const EMPTY_SUPPLIER_FORM = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

export const EMPTY_SUPPLIER_ERRORS = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

export const PO_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "received", label: "Received" },
];

export const PO_FILTER_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "received", label: "Received" },
  { value: "cancelled", label: "Cancelled" },
];

export const EMPTY_PO_FORM = {
  supplier_id: "",
  order_date: DEFAULT_DASHBOARD_DATE,
  status: "draft",
  items: [],
};

export const EMPTY_PO_ERRORS = {
  supplier_id: "",
  order_date: "",
  status: "",
  items: "",
  itemErrors: {},
};

export const ADJUSTMENT_REASONS = [
  { value: "damaged", label: "Damaged" },
  { value: "expired", label: "Expired" },
  { value: "physical_count", label: "Physical Count" },
  { value: "lost_missing", label: "Lost / Missing" },
  { value: "found", label: "Found" },
  { value: "correction", label: "Correction" },
];

export const EMPTY_ADJUSTMENT_FORM = {
  reason: "",
  notes: "",
  adjustment_date: DEFAULT_DASHBOARD_DATE,
  items: [],
};

export const EMPTY_ADJUSTMENT_ERRORS = {
  reason: "",
  notes: "",
  items: "",
  itemErrors: {},
};

export const STATUS_BADGE_MAP = {
  draft: {
    label: "Draft",
    className:
      "border border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  received: {
    label: "Received",
    className:
      "border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  approved: {
    label: "Approved",
    className:
      "border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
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
