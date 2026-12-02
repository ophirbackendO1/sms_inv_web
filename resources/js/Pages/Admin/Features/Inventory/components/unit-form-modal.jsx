import { BiLoader } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import { handleChange } from "../../../lib/utils";
import { getUnitById, storeUnit, updateUnit } from "../api/inventory-api";
import useInventoryModalForm from "../hooks/use-inventory-modal-form";
import { EMPTY_UNIT_ERRORS, EMPTY_UNIT_FORM } from "../libs/constants";
import { validateUnitForm } from "../libs/validation";

export default function UnitFormModal({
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
    initialForm: EMPTY_UNIT_FORM,
    emptyErrors: EMPTY_UNIT_ERRORS,
    fetcher: getUnitById,
    mapFetchedToForm: (record) => ({
      name: record.name ?? "",
      code: record.code ?? "",
    }),
    validator: validateUnitForm,
    onCreate: storeUnit,
    onUpdate: updateUnit,
    onSuccess,
    onClose,
    createSuccessMessage: "Unit of measure created successfully.",
    updateSuccessMessage: "Unit of measure updated successfully.",
  });

  if (!isOpen) return null;

  const isSubmitDisabled =
    loading || !String(form.name ?? "").trim() || !String(form.code ?? "").trim();

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={isEdit ? "Edit Unit of Measure" : "Add New Unit of Measure"}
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
                ? "Update Unit"
                : "Save Unit"}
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
            placeholder="Unit Name*"
          />
        </Field>

        <Field htmlFor="code" error={errors.code}>
          <Input
            id="code"
            name="code"
            value={form.code}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Symbol*"
          />
        </Field>
      </div>
    </Modal>
  );
}
