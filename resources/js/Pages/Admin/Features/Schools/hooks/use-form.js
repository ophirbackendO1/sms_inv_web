import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { EMPTY_SCHOOL_FORM, EMPTY_SCHOOL_FORM_ERROR } from "../libs/constants";
import { show, store, update } from "../api/api";
import { validateForm } from "../libs/validation";

export default function useForm(id) {
  const isEdit = !!id;
  const [form, setForm] = useState(EMPTY_SCHOOL_FORM);
  const [errors, setErrors] = useState(EMPTY_SCHOOL_FORM_ERROR);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true)
    try {
      const data = await show(id)

      setForm({
        id: data.id ?? "",
        name: data.name ?? "",
        email: data.email ?? "",
        address: data.address ?? "",
        phone_number: data.phone_number ?? "",
      })
    } catch (error) {
      console.error(
        "Error occured while fetching data.",
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch data."
      );
    } finally {
      setLoading(false)
    }
  }

  const validate = () => {
    const valadationErrors = validateForm(form)
    setErrors(valadationErrors)
    return Object.keys(valadationErrors).length === 0;
  }

  const handleSubmit = async (onSuccess) => {
    if (!validate()) return;
    setLoading(true)
    try {
      isEdit ? await update(id, form) : await store(form)
      if (onSuccess) await onSuccess();
      toast.success(`Resource ${isEdit ? 'updated' : 'created'} successfully.`)
      return true;
    } catch (error) {
      console.error(
        `Error occured while ${isEdit ? 'updating' : 'storing'} data.`,
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        `Failed to ${isEdit ? 'update' : 'store'} data.`
      );
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isEdit) {
      fetchData();
    }
  }, [id])

  return {
    form,
    errors,
    loading,
    setForm,
    setErrors,
    handleSubmit,
  };
}
