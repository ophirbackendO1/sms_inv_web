import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { show, store, update } from "../api/api";
import {
  EMPTY_CONTRACT_FORM,
  EMPTY_CONTRACT_FORM_ERROR,
} from "../libs/constants";
import { validateForm } from "../libs/validation";

const NUMERIC_FIELDS = [
  "package_id",
  "school_id",
  "number_of_student",
  "price_per_student",
  "installation_and_trainning_fee",
  "cancellation_fee",
];

const isEditMode = (id) => id !== undefined && id !== null;

const formatFormData = (data) =>
  Object.fromEntries(
    Object.keys(EMPTY_CONTRACT_FORM).map((key) => [
      key,
      data[key] ?? "",
    ])
  );

const formatSubmitData = (form) =>
  Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      NUMERIC_FIELDS.includes(key) ? Number(value) : value,
    ])
  );

export default function useForm(id) {
  const isEdit = isEditMode(id);

  const [form, setForm] = useState(EMPTY_CONTRACT_FORM);
  const [errors, setErrors] = useState(EMPTY_CONTRACT_FORM_ERROR);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    let active = true;

    const fetchContract = async () => {
      setLoading(true);

      try {
        const data = await show(id);

        if (!active) return;

        if (!data) {
          toast.error("Contract not found.");
          return;
        }

        setForm(formatFormData(data));
      } catch (error) {
        if (!active) return;

        console.error(error);
        toast.error("Failed to fetch contract.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchContract();

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (onSuccess) => {
    const nextErrors = validateForm(form);

    setErrors({
      ...EMPTY_CONTRACT_FORM_ERROR,
      ...nextErrors,
    });

    if (Object.keys(nextErrors).length > 0) {
      return false;
    }

    setLoading(true);

    try {
      const data = formatSubmitData(form);

      if (isEdit) {
        await update(id, data);
      } else {
        await store(data);
      }

      toast.success(
        `Contract ${isEdit ? "updated" : "created"} successfully.`
      );

      if (onSuccess) {
        await onSuccess();
      }

      return true;
    } catch (error) {
      console.error(error);

      toast.error(
        `Failed to ${isEdit ? "update" : "create"} contract.`
      );

      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    setForm,
    errors,
    setErrors,
    loading,
    handleSubmit,
  };
}