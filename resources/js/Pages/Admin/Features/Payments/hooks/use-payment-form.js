import { useEffect, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import { toast } from "react-toastify";
import { createPayment, getPaymentFormContext, nextPaymentNumber, PAYMENT_METHODS } from "../api/payment-api";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function usePaymentForm(invoiceId) {
  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [paymentDate, setPaymentDate] = useState(today());
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [status, setStatus] = useState("completed");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;
    getPaymentFormContext(invoiceId).then((data) => {
      if (!active) return;
      setContext(data);
      if (data?.summary) setAmount(String(data.summary.outstanding_balance));
    }).catch((error) => toast.error(error.message ?? "Failed to load invoice payment details.")).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [invoiceId]);

  const outstanding = Number(context?.summary?.outstanding_balance ?? 0);
  const paymentType = useMemo(() => Number(amount) >= outstanding && outstanding > 0 ? "full_payment" : "partial_payment", [amount, outstanding]);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const value = Number(amount);
    if (!paymentDate) nextErrors.payment_date = "Payment date is required.";
    if (!Number.isFinite(value) || value <= 0) nextErrors.amount = "Enter an amount greater than zero.";
    else if (value > outstanding) nextErrors.amount = "Payment cannot exceed the outstanding balance.";
    if (!PAYMENT_METHODS.includes(method)) nextErrors.payment_method = "Choose a payment method.";
    if (!context?.invoice) nextErrors.invoice_id = "Invoice was not found.";
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }

    setSaving(true);
    try {
      const id = await createPayment({
        invoice_id: Number(invoiceId), amount: value, payment_method: method,
        payment_type: paymentType, payment_date: paymentDate, status,
        reference_number: referenceNumber, notes,
      });
      toast.success("Payment recorded.");
      router.visit(route("admin.payments.view", id));
    } catch (error) {
      toast.error(error.message ?? "Failed to record payment.");
    } finally {
      setSaving(false);
    }
  };

  return {
    context, loading, saving, errors, paymentDate, setPaymentDate, amount, setAmount,
    method, setMethod, status, setStatus, referenceNumber, setReferenceNumber,
    notes, setNotes, paymentType, outstanding, submit,
    paymentNumber: nextPaymentNumber(),
  };
}
