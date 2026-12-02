import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function useInventoryModalForm({
  id = null,
  isOpen,
  initialForm,
  emptyErrors,
  getInitialValues,
  fetcher,
  mapFetchedToForm,
  validator,
  onCreate,
  onUpdate,
  onSuccess,
  onClose,
  createSuccessMessage = "Created successfully.",
  updateSuccessMessage = "Updated successfully.",
}) {
  const isEdit = id !== null && id !== undefined;
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState(emptyErrors);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setErrors(emptyErrors);

    if (!isEdit) {
      let active = true;
      const resolveDefaults = async () => {
        const defaults = getInitialValues ? await getInitialValues() : initialForm;
        if (active) setForm({ ...initialForm, ...defaults });
      };
      resolveDefaults();
      return () => {
        active = false;
      };
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const record = await fetcher(id);
        if (active && record) {
          setForm(mapFetchedToForm ? mapFetchedToForm(record) : record);
        }
      } catch (error) {
        toast.error(error?.message || "Failed to load details.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit, isOpen]);

  const handleClose = () => {
    setForm(initialForm);
    setErrors(emptyErrors);
    onClose?.();
  };

  const handleSubmit = async () => {
    const validationErrors = validator ? validator(form) : {};
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return false;

    setLoading(true);
    try {
      if (isEdit) {
        await onUpdate(id, form);
        toast.success(updateSuccessMessage);
      } else {
        await onCreate(form);
        toast.success(createSuccessMessage);
      }
      await onSuccess?.();
      handleClose();
      return true;
    } catch (error) {
      toast.error(error?.message || "Failed to save record.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    isEdit,
    form,
    setForm,
    errors,
    setErrors,
    loading,
    handleClose,
    handleSubmit,
  };
}
