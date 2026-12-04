import { BiLoader } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Textarea from "../../../Components/Ui/Textarea";
import { handleChange } from "../../../lib/utils";
import {
  getSupplierById,
  storeSupplier,
  updateSupplier,
} from "../api/inventory-api";
import useInventoryModalForm from "../hooks/use-inventory-modal-form";
import {
  EMPTY_SUPPLIER_ERRORS,
  EMPTY_SUPPLIER_FORM,
} from "../libs/constants";
import { validateSupplierForm } from "../libs/validation";

export default function SupplierFormModal({
  id = null,
  isOpen,
  onClose,
  onSuccess,
}) {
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
    initialForm: EMPTY_SUPPLIER_FORM,
    emptyErrors: EMPTY_SUPPLIER_ERRORS,
    fetcher: getSupplierById,
    mapFetchedToForm: (record) => ({
      name: record.name ?? "",
      phone: record.phone ?? "",
      email: record.email ?? "",
      address: record.address ?? "",
    }),
    validator: validateSupplierForm,
    onCreate: storeSupplier,
    onUpdate: updateSupplier,
    onSuccess,
    onClose,
    createSuccessMessage: "Supplier created successfully.",
    updateSuccessMessage: "Supplier updated successfully.",
  });

  if (!isOpen) return null;

  const isSubmitDisabled =
    loading ||
    !String(form.name ?? "").trim() ||
    !String(form.phone ?? "").trim();

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={isEdit ? "Edit Supplier" : "Add New Supplier"}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} type="button">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            type="button"
          >
            {loading && <BiLoader className="animate-spin" />}
            {loading
              ? isEdit
                ? "Updating..."
                : "Saving..."
              : isEdit
                ? "Update Supplier"
                : "Save Supplier"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field htmlFor="name" error={errors.name}>
          <Input
            id="name"
            name="name"
            value={form.name}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Supplier Name *"
          />
        </Field>

        <Field htmlFor="phone" error={errors.phone}>
          <Input
            id="phone"
            name="phone"
            value={form.phone}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Phone Number *"
          />
        </Field>

        <Field htmlFor="email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Email (Optional)"
          />
        </Field>

        <Field htmlFor="address" error={errors.address}>
          <Textarea
            id="address"
            name="address"
            value={form.address}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Address (Optional)"
          />
        </Field>
      </div>
    </Modal>
  );
}
