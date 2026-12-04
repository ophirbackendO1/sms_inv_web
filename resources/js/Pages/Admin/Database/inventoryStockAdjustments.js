export const inventoryStockAdjustments = [
  {
    id: 1,
    adjustment_number: "ADJ-20261202-0120",
    adjustment_date: "2026-11-30",
    reason: "damaged",
    status: "approved",
    notes: "Water damage discovered during routine shelf check.",
    created_at: "2026-11-30 14:15:00",
    items: [
      {
        product_id: 1,
        unit: "pcs",
        previous_stock: 322,
        counted_qty: 320,
        difference: -2,
        unit_cost: 14000,
      },
    ],
  },
  {
    id: 2,
    adjustment_number: "ADJ-20261202-0121",
    adjustment_date: "2026-11-30",
    reason: "damaged",
    status: "approved",
    notes: "",
    created_at: "2026-11-30 15:20:00",
    items: [
      {
        product_id: 6,
        unit: "pcs",
        previous_stock: 9,
        counted_qty: 9,
        difference: 0,
        unit_cost: 12000,
      },
    ],
  },
];
