import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { renewContract, show } from "../api/api";
import { validateRenewalForm } from "../libs/validation";

const dayString = (date) => date.toISOString().slice(0, 10);
const addDays = (value, amount) => {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return dayString(date);
};
const addOneYearMinusDay = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  date.setUTCDate(date.getUTCDate() - 1);
  return dayString(date);
};

export default function useRenewContract(contractId) {
  const [previousContract, setPreviousContract] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPreviousContract(null);
    setForm(null);
    show(contractId).then((contract) => {
      if (!active) return;
      if (!contract) { toast.error("Contract not found."); return; }
      setPreviousContract(contract);
      const today = dayString(new Date());
      const nextDay = addDays(contract.end_date, 1);
      const startDate = contract.status === "active" ? nextDay : (nextDay > today ? nextDay : today);
      setForm({
        package_id: contract.package_id,
        school_id: contract.school_id,
        start_date: startDate,
        end_date: addOneYearMinusDay(startDate),
        number_of_student: contract.number_of_student ?? "",
        price_per_student: contract.price_per_student ?? "",
        installation_and_trainning_fee: contract.installation_and_trainning_fee ?? 0,
        cancellation_fee: contract.cancellation_fee ?? 0,
        note: `Renewed from contract #${contract.id}.`,
      });
    }).catch((error) => {
      if (active) { console.error("Error fetching previous contract:", error); toast.error("Failed to fetch contract details."); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contractId]);

  const handleSubmit = async (onSuccess) => {
    if (!previousContract || !form) return false;
    const nextErrors = validateRenewalForm(form, previousContract);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return false;
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [
        key,
        ["package_id", "school_id", "number_of_student", "price_per_student", "installation_and_trainning_fee", "cancellation_fee"].includes(key) ? Number(value) : value,
      ]));
      const renewed = await renewContract(contractId, payload);
      toast.success("Contract renewed successfully.");
      if (onSuccess) await onSuccess(renewed);
      return true;
    } catch (error) {
      console.error("Error renewing contract:", error);
      toast.error(error.message || "Failed to renew contract.");
      return false;
    } finally { setSubmitting(false); }
  };

  return { previousContract, form, setForm, errors, loading, submitting, handleSubmit };
}
