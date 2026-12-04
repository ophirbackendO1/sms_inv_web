import { useEffect, useMemo, useState } from "react";
import { BiCube, BiLoader, BiPlus, BiTrash } from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import { getUnits, storePurchaseOrder } from "../api/inventory-api";
import {
  DEFAULT_DASHBOARD_DATE,
  EMPTY_PO_ERRORS,
  EMPTY_PO_FORM,
  PO_STATUS_OPTIONS,
  PRODUCT_UNITS,
} from "../libs/constants";
import { formatCurrency } from "../libs/utils";
import { validatePurchaseOrderForm } from "../libs/validation";
import ProductSelectModal from "./product-select-modal";
import PurchaseDateInput from "./purchase-date-input";
import { PurchaseModalTitle } from "./purchase-modal-title";
import PurchaseProductThumb from "./purchase-product-thumb";

/**
 * Modal for creating a new purchase order with vendor details and product line items.
 */
export default function PurchaseOrderFormModal({
  isOpen,
  suppliers = [],
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState(EMPTY_PO_FORM);
  const [errors, setErrors] = useState(EMPTY_PO_ERRORS);
  const [units, setUnits] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setForm({
      ...EMPTY_PO_FORM,
      order_date: DEFAULT_DASHBOARD_DATE,
      items: [],
    });
    setErrors(EMPTY_PO_ERRORS);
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
        label: `${u.name} (${u.code})`,
      }));
    }
    return PRODUCT_UNITS.map((code) => ({
      value: code,
      label: code,
    }));
  }, [units]);

  const selectedProductIds = useMemo(
    () => form.items.map((item) => item.product_id),
    [form.items]
  );

  const grandTotal = useMemo(
    () =>
      form.items.reduce(
        (sum, item) =>
          sum + (Number(item.quantity) || 0) * (Number(item.unit_cost) || 0),
        0
      ),
    [form.items]
  );

  const handleClose = () => {
    if (submitting) return;
    setForm(EMPTY_PO_FORM);
    setErrors(EMPTY_PO_ERRORS);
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
            current_stock: product.stock,
            product_unit: product.unit,
            product_image: product.image ?? "",
          };
        }

        return {
          product_id: Number(product.id),
          product_name: product.name,
          sku: product.sku,
          current_stock: product.stock,
          product_unit: product.unit,
          product_image: product.image ?? "",
          unit: product.unit || "pcs",
          quantity: "1",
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
    const validationErrors = validatePurchaseOrderForm(form);
    setErrors({ ...EMPTY_PO_ERRORS, ...validationErrors });
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const created = await storePurchaseOrder(form);
      await onSuccess?.(created);
      onClose?.();
    } catch (error) {
      toast.error(error?.message || "Failed to create purchase order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isSubmitDisabled =
    submitting ||
    !form.supplier_id ||
    !form.order_date ||
    !form.status ||
    form.items.length === 0;

  return (
    <>
      <Modal
        open={isOpen}
        onClose={() => {
          if (!showProductPicker) handleClose();
        }}
        title={
          <PurchaseModalTitle
            title="Create Purchase Order"
            subtitle="Fill out the form below to issue a new purchase order."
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
              {submitting ? "Saving..." : "Save Purchase Order"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-border p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field
                label="Supplier"
                htmlFor="po_supplier_id"
                required
                error={errors.supplier_id}
              >
                <Select
                  id="po_supplier_id"
                  value={form.supplier_id}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      supplier_id: e.target.value,
                    }));
                    setErrors((prev) => ({ ...prev, supplier_id: "" }));
                  }}
                  placeholder="Select supplier"
                  error={errors.supplier_id}
                >
                  {suppliers.map((supplier) => (
                    <SelectOption key={supplier.id} value={String(supplier.id)}>
                      {supplier.name}
                    </SelectOption>
                  ))}
                </Select>
              </Field>

              <Field
                label="Reference Date"
                htmlFor="po_order_date"
                required
                error={errors.order_date}
              >
                <PurchaseDateInput
                  id="po_order_date"
                  ariaLabel="Reference Date"
                  value={form.order_date}
                  onChange={(val) => {
                    setForm((prev) => ({ ...prev, order_date: val }));
                    setErrors((prev) => ({ ...prev, order_date: "" }));
                  }}
                  error={errors.order_date}
                />
              </Field>

              <Field
                label="Status"
                htmlFor="po_status"
                required
                error={errors.status}
              >
                <Select
                  id="po_status"
                  value={form.status}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, status: e.target.value }));
                    setErrors((prev) => ({ ...prev, status: "" }));
                  }}
                  placeholder="Select status"
                  error={errors.status}
                >
                  {PO_STATUS_OPTIONS.map((opt) => (
                    <SelectOption key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectOption>
                  ))}
                </Select>
              </Field>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-foreground">
                Order Items ({form.items.length})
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
                  Click &ldquo;Add Products&rdquo; button above to select items
                  for this PO.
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
                  const subtotal =
                    (Number(item.quantity) || 0) *
                    (Number(item.unit_cost) || 0);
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
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div className="flex flex-wrap items-start gap-3">
                            <div className="w-40">
                              <Field
                                label="UOM"
                                htmlFor={`po-uom-${item.product_id}`}
                                error={lineError.unit}
                              >
                                <Select
                                  id={`po-uom-${item.product_id}`}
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
                                htmlFor={`po-qty-${item.product_id}`}
                                error={lineError.quantity}
                              >
                                <Input
                                  id={`po-qty-${item.product_id}`}
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    updateLineItem(
                                      item.product_id,
                                      "quantity",
                                      e.target.value
                                    )
                                  }
                                  error={lineError.quantity}
                                />
                              </Field>
                            </div>

                            <div className="w-36">
                              <Field
                                label="Unit Cost"
                                htmlFor={`po-cost-${item.product_id}`}
                                error={lineError.unit_cost}
                              >
                                <Input
                                  id={`po-cost-${item.product_id}`}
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
                          </div>

                          <div className="text-right text-sm tabular-nums">
                            <span className="text-muted-foreground">
                              Subtotal:{" "}
                            </span>
                            <span className="font-bold text-foreground">
                              {formatCurrency(subtotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/40 px-4 py-3.5 text-sm">
                  <span className="font-medium text-muted-foreground">
                    Grand Total ({form.items.length}{" "}
                    {form.items.length === 1 ? "Item" : "Items"})
                  </span>
                  <span className="text-base font-bold text-foreground tabular-nums">
                    {formatCurrency(grandTotal)}
                  </span>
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
