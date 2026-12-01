import { BiLoader } from "react-icons/bi";

import Button from "../../../Components/Ui/Button";
import Field from "../../../Components/Ui/Field";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";

import { formatDate } from "../../../lib/utils";
import { packageName, schoolName } from "../libs/utils";

import useRenewContract from "../hooks/use-renew-contract";
import ContractStatusBadge from "./contract-status-badge";

const PREVIOUS_DETAILS = [
  {
    label: "Contract Number",
    getValue: (contract) => `#${contract.id}`,
  },
  {
    label: "School",
    getValue: (contract) => schoolName(contract.school_id),
  },
  {
    label: "Package",
    getValue: (contract) => packageName(contract.package_id),
  },
  {
    label: "Previous Start Date",
    getValue: (contract) => formatDate(contract.start_date),
  },
  {
    label: "Previous End Date",
    getValue: (contract) => formatDate(contract.end_date),
  },
  {
    label: "Number of Students",
    getValue: (contract) =>
      Number(contract.number_of_student).toLocaleString("en-US"),
  },
  {
    label: "Price Per Student",
    getValue: (contract) => formatMoney(contract.price_per_student),
  },
  {
    label: "Status",
    getValue: (contract) => contract.status,
    render: (value) => <ContractStatusBadge status={value} />,
  },
];

const RENEWAL_FIELDS = [
  {
    name: "start_date",
    label: "New Start Date",
    type: "date",
    required: true,
  },
  {
    name: "end_date",
    label: "New End Date",
    type: "date",
    required: true,
  },
  {
    name: "number_of_student",
    label: "Number of Students",
    type: "number",
    min: "1",
    required: true,
  },
  {
    name: "price_per_student",
    label: "Price Per Student (MMK)",
    type: "number",
    min: "0",
    required: true,
  },
  {
    name: "installation_and_trainning_fee",
    label: "Installation and Training Fee (MMK)",
    type: "number",
    min: "0",
    required: true,
    id: "installation_fee",
  },
  {
    name: "cancellation_fee",
    label: "Cancellation Fee (MMK)",
    type: "number",
    min: "0",
    required: true,
  },
];

function formatMoney(value) {
  return `${Number(value ?? 0).toLocaleString("en-US")} MMK`;
}

function PreviousContractInformation({ contract }) {
  return (
    <section className="rounded-lg border border-border bg-muted/30 p-4">
      <h3 className="mb-3 text-sm font-semibold">
        Previous Contract Information
      </h3>

      <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
        {PREVIOUS_DETAILS.map(({ label, getValue, render }) => {
          const value = getValue(contract);

          return (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">
                {label}
              </dt>

              <dd className="text-sm font-medium">
                {render ? render(value) : value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function RenewalField({ field, form, errors, onChange }) {
  const {
    name,
    label,
    type,
    min,
    required,
    id,
  } = field;

  const fieldId = `renew_${id || name}`;

  return (
    <Field
      label={label}
      htmlFor={fieldId}
      required={required}
      error={errors[name]}
    >
      <Input
        id={fieldId}
        name={name}
        type={type}
        min={min}
        step={type === "number" ? "1" : undefined}
        value={form[name]}
        onChange={onChange}
      />
    </Field>
  );
}

function NewContractInformation({ form, errors, onChange }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h3 className="text-sm font-semibold">
          New Contract Information
        </h3>

        <p className="text-xs text-muted-foreground">
          School and package remain linked to the previous contract.
        </p>
      </div>

      <Field label="School" htmlFor="renew_school">
        <Input
          id="renew_school"
          value={schoolName(form.school_id)}
          disabled
        />
      </Field>

      <Field label="Package" htmlFor="renew_package">
        <Input
          id="renew_package"
          value={packageName(form.package_id)}
          disabled
        />
      </Field>

      {RENEWAL_FIELDS.map((field) => (
        <RenewalField
          key={field.name}
          field={field}
          form={form}
          errors={errors}
          onChange={onChange}
        />
      ))}

      <div className="sm:col-span-2">
        <Field
          label="Note"
          htmlFor="renew_note"
          error={errors.note}
        >
          <Input
            id="renew_note"
            name="note"
            value={form.note}
            onChange={onChange}
            placeholder="Add a note about this renewal"
          />
        </Field>
      </div>
    </section>
  );
}

function RenewContractFooter({
  loading,
  submitting,
  onClose,
  onRenew,
}) {
  const disabled = loading || submitting;

  return (
    <>
      <Button
        onClick={onClose}
        variant="secondary"
      >
        Cancel
      </Button>

      <Button
        onClick={onRenew}
        disabled={disabled}
      >
        {disabled && (
          <BiLoader className="animate-spin" />
        )}

        {loading
          ? "Loading..."
          : submitting
            ? "Renewing..."
            : "Renew Contract"}
      </Button>
    </>
  );
}

export default function RenewContractModal({
  contractId,
  isOpen,
  onClose,
  onSuccess,
}) {
  const {
    previousContract,
    form,
    setForm,
    errors,
    loading,
    submitting,
    handleSubmit,
  } = useRenewContract(contractId);

  const setValue = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const renew = async () => {
    const success = await handleSubmit(onSuccess);

    if (success) onClose();
  };

  const isReady = !loading && previousContract && form;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Renew Contract"
      description="Create a new contract while preserving the previous agreement history."
      size="xl"
      footer={
        <RenewContractFooter
          loading={loading}
          submitting={submitting}
          onClose={onClose}
          onRenew={renew}
        />
      }
    >
      {!isReady ? (
        <div className="py-8 text-center text-sm text-muted-foreground">
          Loading contract details...
        </div>
      ) : (
        <div className="space-y-5">
          <PreviousContractInformation contract={previousContract} />

          <NewContractInformation
            form={form}
            errors={errors}
            onChange={setValue}
          />
        </div>
      )}
    </Modal>
  );
}