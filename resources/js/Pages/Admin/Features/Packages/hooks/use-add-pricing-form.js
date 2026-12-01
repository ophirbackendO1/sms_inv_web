import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useDeleteConfirmation from "../../../Hooks/use-delete-confirmation";
import { packagePricings } from "../../../Database/packagePricings";
import { getPricings, show } from "../api/package-api";
import { EMPTY_ADD_PRICING_FORM, EMPTY_ADD_PRICING_FORM_ERRORS } from "../libs/constants";
import { validateForm } from "../libs/validations";

export default function useAddPricingForm(packageId) {
  const [packageData, setPackageData] = useState(null);
  const [packageLoading, setPackageLoading] = useState(true);
  const [packageError, setPackageError] = useState("");

  const [existingPricings, setExistingPricings] = useState([]);
  const [pendingPricings, setPendingPricings] = useState([]);

  const [form, setForm] = useState(EMPTY_ADD_PRICING_FORM);
  const [errors, setErrors] = useState(EMPTY_ADD_PRICING_FORM_ERRORS);

  const [editingPricingId, setEditingPricingId] = useState(null);

  const [saving, setSaving] = useState(false);

  const deleteConfirmation = useDeleteConfirmation();

  const refreshExistingPricings = async () => {
    try {
      const res = await getPricings(Number(packageId))
      setExistingPricings(res)
    } catch (error) {
      toast.error("Failed to refresh pricings.")
    }
  };

  const loadPackage = async (active) => {
    setPackageLoading(true);
    setPackageError("");
    try {
      const data = await show(packageId);
      if (active) {
        setPackageData(data);
        setExistingPricings(packagePricings.filter((pricing) => pricing.package_id === Number(packageId)));
      }
    } catch (error) {
      console.error("Error occurred while loading package pricings.", error);
      if (active) {
        setPackageData(null);
        setPackageError(error.message || "Package not found.");
      }
    } finally {
      if (active) setPackageLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setPackageLoading(true);
    setPendingPricings([]);
    setForm(EMPTY_ADD_PRICING_FORM);
    setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
    setEditingPricingId(null);
    loadPackage(active);
    return () => { active = false; };
  }, [packageId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "", ranges: "" }));
  };

  const addPricingRange = () => {
    const nextErrors = validateForm(form, packageId, existingPricings, pendingPricings);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return false;

    setPendingPricings((current) => [...current, {
      draft_id: `${Date.now()}-${Math.random()}`,
      package_id: Number(packageId),
      min_student: Number(form.min_student),
      max_student: Number(form.max_student),
      price_per_student: Number(form.price_per_student),
    }]);
    setForm(EMPTY_ADD_PRICING_FORM);
    setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
    return true;
  };

  const removePendingPricing = (draftId) => {
    setPendingPricings((current) => current.filter((pricing) => pricing.draft_id !== draftId));
    setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
  };

  const startEditingPricing = (pricing) => {
    setEditingPricingId(pricing.id);
    setForm({
      min_student: String(pricing.min_student),
      max_student: String(pricing.max_student),
      price_per_student: String(pricing.price_per_student),
    });
    setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
    document.getElementById("pricing-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEditingPricing = () => {
    setEditingPricingId(null);
    setForm(EMPTY_ADD_PRICING_FORM);
    setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
  };

  const updatePricing = async () => {
    const nextErrors = validateForm(form, packageId, existingPricings, pendingPricings, { excludedPricingId: editingPricingId });
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return false;

    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const pricing = packagePricings.find((item) =>
        item.id === editingPricingId && item.package_id === Number(packageId)
      );
      if (!pricing) throw new Error("Pricing record not found.");

      Object.assign(pricing, {
        min_student: Number(form.min_student),
        max_student: Number(form.max_student),
        price_per_student: Number(form.price_per_student),
      });
      await refreshExistingPricings();
      cancelEditingPricing();
      toast.success("Pricing record updated successfully.");
      return true;
    } catch (error) {
      console.error("Error occurred while updating package pricing.", error);
      toast.error(error.message || "Failed to update pricing record.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deletePricing = async (pricing) => {
    deleteConfirmation.requestConfirmation({
      title: `Delete pricing range ${pricing.min_student}–${pricing.max_student}?`,
      description: "This action cannot be undone.",
      onConfirm: async () => {
        const index = packagePricings.findIndex((item) =>
          item.id === pricing.id && item.package_id === Number(packageId)
        );
        if (index === -1) {
          toast.error("Pricing record not found.");
          return;
        }

        packagePricings.splice(index, 1);
        await refreshExistingPricings();
        if (editingPricingId === pricing.id) cancelEditingPricing();
        toast.success("Pricing record deleted successfully.");
      },
    });
  };

  const savePendingPricings = async () => {
    const hasUnaddedValues = Object.values(form).some((value) => value !== "");

    if (hasUnaddedValues) {
      const nextErrors = validateForm(form, packageId, existingPricings, pendingPricings);
      if (Object.values(nextErrors).some(Boolean)) {
        setErrors(nextErrors);
        return false;
      }

      setErrors({ ...EMPTY_ADD_PRICING_FORM_ERRORS, ranges: "Add the current range to the pending list or clear the form before saving." });
      return false;
    }

    if (pendingPricings.length === 0) {
      setErrors((current) => ({ ...current, ranges: "Add at least one pricing range before saving." }));
      return false;
    }

    const validatedPending = [];

    for (const pricing of pendingPricings) {
      const candidate = {
        min_student: String(pricing.min_student),
        max_student: String(pricing.max_student),
        price_per_student: String(pricing.price_per_student),
      };
      const nextErrors = validateForm(candidate, packageId, existingPricings, pendingPricings, { excludedPendingId: pricing.draft_id });
      if (Object.values(nextErrors).some(Boolean)) {
        setErrors(nextErrors);
        return false;
      }

      validatedPending.push(pricing);
    }

    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      let nextId = packagePricings.reduce((maxId, pricing) => Math.max(maxId, Number(pricing.id) || 0), 0) + 1;
      validatedPending.forEach(({ draft_id, ...pricing }) => {
        packagePricings.push({ ...pricing, id: nextId++ });
      });

      await refreshExistingPricings();
      setPendingPricings([]);
      setErrors(EMPTY_ADD_PRICING_FORM_ERRORS);
      toast.success("Pricing ranges saved successfully.");
      return true;
    } catch (error) {
      console.error("Error occurred while saving package pricings.", error);
      toast.error(error.message || "Failed to save pricing ranges.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    packageId: Number(packageId),
    packageData,
    packageLoading,
    packageError,
    existingPricings,
    pendingPricings,
    form,
    errors,
    editingPricingId,
    saving,
    handleChange,
    addPricingRange,
    removePendingPricing,
    startEditingPricing,
    cancelEditingPricing,
    updatePricing,
    deletePricing,
    savePendingPricings,
  };
}
