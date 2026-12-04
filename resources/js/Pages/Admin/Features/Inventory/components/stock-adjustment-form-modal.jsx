import { useEffect, useMemo, useState } from "react";
import { BiCube, BiLoader, BiPlus, BiTrash } from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import { getUnits, storeStockAdjustment } from "../api/inventory-api";
import {
  ADJUSTMENT_REASONS,
  DEFAULT_DASHBOARD_DATE,
  EMPTY_ADJUSTMENT_ERRORS,
  EMPTY_ADJUSTMENT_FORM,
  PRODUCT_UNITS,
} from "../libs/constants";
import {
  calculateItemDifference,
  formatSignedDifference,
} from "../libs/utils";
import { validateStockAdjustmentForm } from "../libs/validation";
import ProductSelectModal from "./product-select-modal";
import { PurchaseModalTitle } from "./purchase-modal-title";
import PurchaseProductThumb from "./purchase-product-thumb";

function differenceTextClass(diff) {
  if (diff > 0) return "text-emerald-600 dark:text-emerald-400";
  if (diff < 0) return "text-rose-600 dark:text-rose-400";
  return "text-foreground";
}

/**
 * Modal for recording physical inventory count adjustments across selected products.
 */
export default function StockAdjustmentFormModal({
  isOpen,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState(EMPTY_ADJUSTMENT_FORM);
  const [errors, setErrors] = useState(EMPTY_ADJUSTMENT_ERRORS);
  const [units, setUnits] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setForm({
      ...EMPTY_ADJUSTMENT_FORM,
      adjustment_date: DEFAULT_DASHBOARD_DATE,
      items: [],
    });
    setErrors(EMPTY_ADJUSTMENT_ERRORS);
    setShowProductPicker(false);

    let active = true;
    getUnits()
      .then((list) => {
        if (active) setUnits(list);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isOpen]);

  const unitOptions = useMemo(() => {
    if (units.length > 0) {
      return units.map((u) => ({
        value: u.code,
        name: u.name,
        label: `${u.name} (${u.code})`,
      }));
    }
    return PRODUCT_UNITS.map((code) => ({
      value: code,
      name: code,
      label: code,
    }));
  }, [units]);

  const unitNameByCode = useMemo(() => {
    const map = new Map();
    unitOptions.forEach((opt) => map.set(opt.value, opt.name));
    return map;
  }, [unitOptions]);

  const selectedProductIds = useMemo(
    () => form.items.map((item) => item.product_id),
    [form.items]
  );

  const uomBreakdown = useMemo(() => {
    const grouped = new Map();
    form.items.forEach((item) => {
      const code = item.unit || item.product_unit || "pcs";
      const diff = calculateItemDifference(item.counted_qty, item.current_stock);
      grouped.set(code, (grouped.get(code) ?? 0) + diff);
    });

    return Array.from(grouped.entries()).map(([code, difference]) => ({
      unit: code,
      label: unitNameByCode.get(code) ?? code,
      difference,
    }));
  }, [form.items, unitNameByCode]);

  const handleClose = () => {
    if (submitting) return;
    setForm(EMPTY_ADJUSTMENT_FORM);
    setErrors(EMPTY_ADJUSTMENT_ERRORS);
    setShowProductPicker(false);
    onClose?.();
  };

  const handleProductsPicked = (selectedProducts) => {
    setForm((prev) => {
      const existingById = new Map(
        prev.items.map((item) => [Number(item.product_id), item])
      );

      const nextItems = selectedProducts.map((product) => {
        const existing = existingById.get(Number(product.id));
        if (existing) {
          return {
            ...existing,
            product_name: product.name,
            sku: product.sku,
            current_stock: Number(product.stock ?? 0),
            product_unit: product.unit,
            product_image: product.image ?? "",
          };
        }

        return {
          product_id: Number(product.id),
          product_name: product.name,
          sku: product.sku,
          current_stock: Number(product.stock ?? 0),
          product_unit: product.unit,
          product_image: product.image ?? "",
          unit: product.unit || "pcs",
          counted_qty: String(product.stock ?? 0),
          unit_cost: String(product.cost_price ?? 0),
        };
      });

      return { ...prev, items: nextItems };
    });

    setErrors((prev) => ({ ...prev, items: "", itemErrors: {} }));
  };

  const updateLineItem = (productId, field, value) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        Number(item.product_id) === Number(productId)
          ? { ...item, [field]: value }
          : item
      ),
    }));

    setErrors((prev) => {
      if (!prev.itemErrors?.[productId]) return prev;
      const nextItemErrors = { ...prev.itemErrors };
      delete nextItemErrors[productId];
      return { ...prev, itemErrors: nextItemErrors };
    });
  };

  const removeLineItem = (productId) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter(
        (item) => Number(item.product_id) !== Number(productId)
      ),
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateStockAdjustmentForm(form);
    setErrors({ ...EMPTY_ADJUSTMENT_ERRORS, ...validationErrors });
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const created = await storeStockAdjustment(form);
      await onSuccess?.(created);
      onClose?.();
    } catch (error) {
      toast.error(error?.message || "Failed to save stock adjustment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isSubmitDisabled =
    submitting || !form.reason || form.items.length === 0;

  return (
    <>
      <Modal
        open={isOpen}
        onClose={() => {
          if (!showProductPicker) handleClose();
        }}
        title={
          <PurchaseModalTitle
            title="Create Stock Adjustment"
            subtitle="Record physical counts, damages, and discrepancies."
          />
        }
        size="xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitDisabled}
            >
              {submitting && <BiLoader className="animate-spin" />}
              {submitting ? "Saving..." : "Save Adjustment"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-border p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field
                label="Reason"
                htmlFor="adj_reason"
                required
                error={errors.reason}
              >
                <Select
                  id="adj_reason"
                  value={form.reason}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, reason: e.target.value }));
                    setErrors((prev) => ({ ...prev, reason: "" }));
                  }}
                  placeholder="Select reason"
                  error={errors.reason}
                >
                  {ADJUSTMENT_REASONS.map((item) => (
                    <SelectOption key={item.value} value={item.value}>
                      {item.label}
                    </SelectOption>
                  ))}
                </Select>
              </Field>

              <Field
                label="Notes / Remarks"
                htmlFor="adj_notes"
                className="sm:col-span-2"
                error={errors.notes}
              >
                <Input
                  id="adj_notes"
                  value={form.notes}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, notes: e.target.value }));
                    setErrors((prev) => ({ ...prev, notes: "" }));
                  }}
                  placeholder="Notes / Remarks"
                  error={errors.notes}
                />
              </Field>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-foreground">
                Adjustment Items ({form.items.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                icon={BiPlus}
                onClick={() => setShowProductPicker(true)}
              >
                Add Products
              </Button>
            </div>

            {errors.items && (
              <p className="text-xs font-medium text-destructive">
                {errors.items}
              </p>
            )}

            {form.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-border/60 bg-muted/30 px-6 py-10 text-center">
                <BiCube size={32} className="text-muted-foreground" />
                <p className="mt-3 text-sm font-bold text-foreground">
                  No item added yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Click &ldquo;Add Products&rdquo; to select items for physical
                  count adjustment.
                </p>
                <Button
                  type="button"
                  icon={BiPlus}
                  onClick={() => setShowProductPicker(true)}
                  className="mt-4"
                >
                  Add Products
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {form.items.map((item) => {
                  const difference = calculateItemDifference(
                    item.counted_qty,
                    item.current_stock
                  );
                  const lineError = errors.itemErrors?.[item.product_id] ?? {};
                  const hasItemUnitInList = unitOptions.some(
                    (opt) => opt.value === item.unit
                  );

                  return (
                    <div
                      key={item.product_id}
                      className="space-y-3 rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <PurchaseProductThumb
                            image={item.product_image}
                            name={item.product_name}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              SKU: {item.sku} | Stock: {item.current_stock}{" "}
                              {item.product_unit}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.product_name}`}
                          onClick={() => removeLineItem(item.product_id)}
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <BiTrash size={16} />
                        </button>
                      </div>

                      <div className="border-t border-dashed border-border pt-3">
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="w-40">
                            <Field
                              label="UOM"
                              htmlFor={`adj-uom-${item.product_id}`}
                              error={lineError.unit}
                            >
                              <Select
                                id={`adj-uom-${item.product_id}`}
                                value={item.unit}
                                onChange={(e) =>
                                  updateLineItem(
                                    item.product_id,
                                    "unit",
                                    e.target.value
                                  )
                                }
                                error={lineError.unit}
                              >
                                {!hasItemUnitInList && item.unit && (
                                  <SelectOption value={item.unit}>
                                    {item.unit}
                                  </SelectOption>
                                )}
                                {unitOptions.map((opt) => (
                                  <SelectOption
                                    key={opt.value}
                                    value={opt.value}
                                  >
                                    {opt.label}
                                  </SelectOption>
                                ))}
                              </Select>
                            </Field>
                          </div>

                          <div className="w-24">
                            <Field
                              label="QTY"
                              htmlFor={`adj-qty-${item.product_id}`}
                              error={lineError.counted_qty}
                            >
                              <Input
                                id={`adj-qty-${item.product_id}`}
                                type="number"
                                min="0"
                                value={item.counted_qty}
                                onChange={(e) =>
                                  updateLineItem(
                                    item.product_id,
                                    "counted_qty",
                                    e.target.value
                                  )
                                }
                                error={lineError.counted_qty}
                              />
                            </Field>
                          </div>

                          <div className="w-36">
                            <Field
                              label="Unit Cost"
                              htmlFor={`adj-cost-${item.product_id}`}
                              error={lineError.unit_cost}
                            >
                              <Input
                                id={`adj-cost-${item.product_id}`}
                                type="number"
                                min="0"
                                value={item.unit_cost}
                                onChange={(e) =>
                                  updateLineItem(
                                    item.product_id,
                                    "unit_cost",
                                    e.target.value
                                  )
                                }
                                error={lineError.unit_cost}
                              />
                            </Field>
                          </div>

                          <div className="flex min-w-[140px] flex-1 flex-col items-center justify-center rounded-lg border border-border/60 bg-muted/40 px-4 py-1.5 text-center tabular-nums">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              Difference
                            </span>
                            <span
                              className={`text-sm font-bold ${differenceTextClass(difference)}`}
                            >
                              {formatSignedDifference(difference)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="rounded-xl border border-border/60 bg-muted/40 px-4 py-3.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    All UOM Conversions &amp; Breakdown :
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {uomBreakdown.map((entry) => (
                      <span
                        key={entry.unit}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs tabular-nums"
                      >
                        <span>{entry.label}</span>
                        <span className={differenceTextClass(entry.difference)}>
                          {formatSignedDifference(entry.difference)}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ProductSelectModal
        isOpen={showProductPicker}
        selectedProductIds={selectedProductIds}
        onClose={() => setShowProductPicker(false)}
        onConfirm={handleProductsPicked}
      />
    </>
  );
}
