import { BiLoader } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Textarea from "../../../Components/Ui/Textarea";
import { handleChange } from "../../../lib/utils";
import {
  getCategoryById,
  storeCategory,
  updateCategory,
} from "../api/inventory-api";
import useInventoryModalForm from "../hooks/use-inventory-modal-form";
import { EMPTY_CATEGORY_ERRORS, EMPTY_CATEGORY_FORM } from "../libs/constants";
import { validateCategoryForm } from "../libs/validation";

export default function CategoryFormModal({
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
    initialForm: EMPTY_CATEGORY_FORM,
    emptyErrors: EMPTY_CATEGORY_ERRORS,
    fetcher: getCategoryById,
    mapFetchedToForm: (record) => ({
      name: record.name ?? "",
      description: record.description ?? "",
    }),
    validator: validateCategoryForm,
    onCreate: storeCategory,
    onUpdate: updateCategory,
    onSuccess,
    onClose,
    createSuccessMessage: "Category created successfully.",
    updateSuccessMessage: "Category updated successfully.",
  });

  if (!isOpen) return null;

  const isSubmitDisabled = loading || !String(form.name ?? "").trim();

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={isEdit ? "Edit Category" : "Add New Category"}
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
                ? "Update Category"
                : "Save Category"}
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
            placeholder="Category Name*"
          />
        </Field>

        <Field htmlFor="description" error={errors.description}>
          <Textarea
            id="description"
            name="description"
            value={form.description}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Description"
          />
        </Field>
      </div>
    </Modal>
  );
}

