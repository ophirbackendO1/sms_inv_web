import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { EMPTY_USER_FORM, EMPTY_USER_FORM_ERROR } from "../libs/constants";
import { show, store, update } from "../api/user-api";
import { validateForm } from "../libs/validation";

export default function useForm(id) {
  const isEdit = id !== null && id !== undefined;
  const [form, setForm] = useState(EMPTY_USER_FORM);
  const [errors, setErrors] = useState(EMPTY_USER_FORM_ERROR);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await show(id);
      setForm({
        school_id: String(data.school_id ?? ""),
        name: data.name ?? "",
        username: data.username ?? "",
        email: data.email ?? "",
      });
    } catch (error) {
      console.error("Error occurred while fetching user.", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to fetch user.");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (onSuccess) => {
    if (!validate()) return false;

    setLoading(true);
    try {
      if (isEdit) await update(id, form);
      else await store(form);

      if (onSuccess) await onSuccess();
      toast.success(`User ${isEdit ? "updated" : "created"} successfully.`);
      return true;
    } catch (error) {
      console.error(`Error occurred while ${isEdit ? "updating" : "creating"} user.`, error.response?.data || error);
      toast.error(error.response?.data?.message || `Failed to ${isEdit ? "update" : "create"} user.`);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEdit) fetchData();
  }, [id]);

  return { form, errors, loading, setForm, setErrors, handleSubmit };
}
