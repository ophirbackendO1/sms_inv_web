import { BiLoader } from "react-icons/bi";

import { packages } from "../../../Database/packages";
import { schools } from "../../../Database/schools";

import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import Modal from "../../../Components/Ui/Modal";

import useForm from "../hooks/use-form";
import { CONTRACT_STATUSES } from "../libs/constants";

const NUMERIC_FIELDS = [
  {
    name: "number_of_student",
    label: "Number of Students",
    min: "1",
  },
  {
    name: "price_per_student",
    label: "Price Per Student (MMK)",
    min: "0",
  },
  {
    name: "installation_and_trainning_fee",
    label: "Installation and Training Fee (MMK)",
    min: "0",
  },
  {
    name: "cancellation_fee",
    label: "Cancellation Fee (MMK)",
    min: "0",
  },
];

export default function ContractForm({ id, isOpen, onClose, onSuccess }) {
  const { form, setForm, errors, loading, handleSubmit } = useForm(id);

  const setValue = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const save = async () => {
    const success = await handleSubmit(onSuccess);

    if (success) onClose();
  };

  const renderNumericFields = () =>
    NUMERIC_FIELDS.map(({ name, label, min }) => (
      <Field
        key={name}
        label={label}
        htmlFor={name}
        required
        error={errors[name]}
      >
        <Input
          id={name}
          name={name}
          type="number"
          min={min}
          step="1"
          value={form[name]}
          onChange={setValue}
        />
      </Field>
    ));

  const renderStatusOptions = () =>
    CONTRACT_STATUSES.map((status) => (
      <SelectOption key={status} value={status}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </SelectOption>
    ));

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={id ? "Edit Contract" : "Create Contract"}
      description={
        id
          ? "Update contract details."
          : "Add a new contract for a school."
      }
      size="xl"
      footer={
        <>
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>

          <Button onClick={save} disabled={loading}>
            {loading && <BiLoader className="animate-spin" />}
            {loading
              ? "Saving..."
              : id
                ? "Update Contract"
                : "Create Contract"}
          </Button>
        </>
      }
    >
      <section className="grid gap-4 bg-card sm:grid-cols-2">
        {/* Package */}
        <Field
          label="Package"
          htmlFor="package_id"
          required
          error={errors.package_id}
        >
          <Select
            id="package_id"
            name="package_id"
            value={form.package_id}
            onChange={setValue}
            placeholder="Select package"
          >
            {packages.map((item) => (
              <SelectOption key={item.id} value={item.id}>
                {item.name}
              </SelectOption>
            ))}
          </Select>
        </Field>

        {/* School */}
        <Field
          label="School"
          htmlFor="school_id"
          required
          error={errors.school_id}
        >
          <Select
            id="school_id"
            name="school_id"
            value={form.school_id}
            onChange={setValue}
            placeholder="Select school"
          >
            {schools.map((item) => (
              <SelectOption key={item.id} value={item.id}>
                {item.name}
              </SelectOption>
            ))}
          </Select>
        </Field>

        {/* Contract Period */}
        <Field
          label="Start Date"
          htmlFor="start_date"
          required
          error={errors.start_date}
        >
          <Input
            id="start_date"
            name="start_date"
            type="date"
            value={form.start_date}
            onChange={setValue}
          />
        </Field>

        <Field
          label="End Date"
          htmlFor="end_date"
          required
          error={errors.end_date}
        >
          <Input
            id="end_date"
            name="end_date"
            type="date"
            value={form.end_date}
            onChange={setValue}
          />
        </Field>

        {/* Pricing and Students */}
        {renderNumericFields()}

        {/* Status */}
        <Field
          label="Status"
          htmlFor="status"
          required
          error={errors.status}
        >
          <Select
            id="status"
            name="status"
            value={form.status}
            onChange={setValue}
            placeholder="Select status"
          >
            {renderStatusOptions()}
          </Select>
        </Field>

        {/* Note */}
        <Field label="Note" htmlFor="note" error={errors.note}>
          <Input
            id="note"
            name="note"
            value={form.note}
            onChange={setValue}
            placeholder="Optional contract notes"
          />
        </Field>
      </section>
    </Modal>
  );
}