import { useEffect, useMemo, useRef, useState } from "react";
import { BiLoader, BiTrash, BiUpload } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import { handleChange } from "../../../lib/utils";
import {
  getNextProductSku,
  getProductById,
  getUnits,
  storeProduct,
  updateProduct,
} from "../api/inventory-api";
import useInventoryModalForm from "../hooks/use-inventory-modal-form";
import {
  EMPTY_PRODUCT_ERRORS,
  EMPTY_PRODUCT_FORM,
  MARGIN_TYPES,
  PRODUCT_UNITS,
} from "../libs/constants";
import {
  calculateSellingPrice,
  deriveMarginFromPrices,
  formatCurrency,
} from "../libs/utils";
import { validateProductForm } from "../libs/validation";

export default function ProductFormModal({
  id = null,
  isOpen,
  categories = [],
  onClose,
  onSuccess,
}) {
  const [unitOptions, setUnitOptions] = useState(PRODUCT_UNITS);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    getUnits()
      .then((list) => {
        if (list.length > 0) setUnitOptions(list.map((u) => u.code));
      })
      .catch(() => {});
  }, [isOpen]);

  const {
    isEdit,
    form,
    setForm,
    errors,
    loading,
    handleClose,
    handleSubmit,
  } = useInventoryModalForm({
    id,
    isOpen,
    initialForm: EMPTY_PRODUCT_FORM,
    emptyErrors: EMPTY_PRODUCT_ERRORS,
    getInitialValues: async () => ({
      sku: await getNextProductSku(),
      category_id: categories[0]?.id ? String(categories[0].id) : "",
    }),
    fetcher: getProductById,
    mapFetchedToForm: (record) => {
      const derived = deriveMarginFromPrices(
        record.cost_price,
        record.selling_price
      );
      return {
        sku: record.sku ?? "",
        barcode: record.barcode ?? "",
        name: record.name ?? "",
        category_id: String(record.category_id ?? ""),
        unit: record.unit ?? "pcs",
        stock: String(record.stock ?? 0),
        min_limit: String(record.min_limit ?? 10),
        cost_price: String(record.cost_price ?? 0),
        margin_type: record.margin_type ?? derived.margin_type,
        margin_value: String(
          record.margin_value ?? derived.margin_value
        ),
        selling_price: String(record.selling_price ?? 0),
        image: record.image ?? "",
      };
    },
    validator: validateProductForm,
    onCreate: storeProduct,
    onUpdate: updateProduct,
    onSuccess,
    onClose,
    createSuccessMessage: "Product created successfully.",
    updateSuccessMessage: "Product updated successfully.",
  });

  const calculatedSalesPrice = useMemo(
    () =>
      calculateSellingPrice(
        form.cost_price,
        form.margin_type,
        form.margin_value
      ),
    [form.cost_price, form.margin_type, form.margin_value]
  );

  const profitAmount = Math.max(
    0,
    calculatedSalesPrice - (Number(form.cost_price) || 0)
  );

  const handleImagePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: typeof reader.result === "string" ? reader.result : "",
      }));
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={isEdit ? "Edit Product" : "Add New Product"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} type="button">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading} type="button">
            {loading && <BiLoader className="animate-spin" />}
            {loading
              ? isEdit
                ? "Updating..."
                : "Saving..."
              : isEdit
                ? "Save Update"
                : "Save Product"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Product Image
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImagePick}
            className="hidden"
          />

          {form.image ? (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3">
              <div className="flex items-center gap-3">
                <img
                  src={form.image}
                  alt={form.name || "Product preview"}
                  className="size-16 rounded-lg border border-border object-cover"
                />
                <div className="text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">Image uploaded</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-0.5 font-semibold text-primary hover:underline"
                  >
                    Change image
                  </button>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                className="h-8 px-2.5 text-rose-500 hover:bg-rose-500/10 hover:text-rose-600"
                onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
              >
                <BiTrash size={15} />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 px-4 py-7 text-center transition-colors hover:bg-primary/10"
            >
              <BiUpload size={22} className="text-primary" />
              <span className="text-sm font-semibold text-foreground">
                Click to upload image
              </span>
            </button>
          )}
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Basic Information
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product Name" htmlFor="name" required error={errors.name}>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="Product Name"
              />
            </Field>

            <Field
              label="Category"
              htmlFor="category_id"
              required
              error={errors.category_id}
            >
              <Select
                id="category_id"
                name="category_id"
                value={form.category_id}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="Category"
              >
                {categories.map((cat) => (
                  <SelectOption key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </SelectOption>
                ))}
              </Select>
            </Field>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Identifiers, Units &amp; Stock
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Custom SKU" htmlFor="sku" required error={errors.sku}>
              <Input
                id="sku"
                name="sku"
                value={form.sku}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="Custom SKU"
              />
            </Field>

            <Field label="Barcode" htmlFor="barcode">
              <Input
                id="barcode"
                name="barcode"
                value={form.barcode}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="Barcode"
              />
            </Field>

            <Field label="Base UOM" htmlFor="unit" required error={errors.unit}>
              <Select
                id="unit"
                name="unit"
                value={form.unit}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="Base UOM"
              >
                {unitOptions.map((unit) => (
                  <SelectOption key={unit} value={unit}>
                    {unit}
                  </SelectOption>
                ))}
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Stock In Hand" htmlFor="stock" required error={errors.stock}>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => handleChange(e, setForm)}
                  placeholder="0"
                />
              </Field>

              <Field
                label="Min Stock (Alert)"
                htmlFor="min_limit"
                required
                error={errors.min_limit}
              >
                <Input
                  id="min_limit"
                  name="min_limit"
                  type="number"
                  min="0"
                  value={form.min_limit}
                  onChange={(e) => handleChange(e, setForm)}
                  placeholder="10"
                />
              </Field>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Pricing &amp; Margins
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="Purchase Price (MMK)"
              htmlFor="cost_price"
              required
              error={errors.cost_price}
            >
              <Input
                id="cost_price"
                name="cost_price"
                type="number"
                min="0"
                value={form.cost_price}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="0"
              />
            </Field>

            <Field label="Margin Type" htmlFor="margin_type">
              <Select
                id="margin_type"
                name="margin_type"
                value={form.margin_type}
                onChange={(e) => handleChange(e, setForm)}
              >
                {MARGIN_TYPES.map((item) => (
                  <SelectOption key={item.value} value={item.value}>
                    {item.label}
                  </SelectOption>
                ))}
              </Select>
            </Field>

            <Field
              label={
                form.margin_type === "percentage"
                  ? "Margin (%)"
                  : "Margin (MMK)"
              }
              htmlFor="margin_value"
              error={errors.margin_value}
            >
              <Input
                id="margin_value"
                name="margin_value"
                type="number"
                min="0"
                value={form.margin_value}
                onChange={(e) => handleChange(e, setForm)}
                placeholder="0"
              />
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/10 px-4 py-2.5 text-sm">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Calculated Sales Price:{" "}
              </span>
              <span className="font-bold text-primary tabular-nums">
                {formatCurrency(calculatedSalesPrice)}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Profit Margin:{" "}
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{formatCurrency(profitAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
