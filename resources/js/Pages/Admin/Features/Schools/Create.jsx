import Button from "../../Components/Ui/Button";
import Modal from "../../Components/Ui/Modal";
import Field from "../../Components/Ui/Field";
import Input from "../../Components/Ui/Input";
import { handleChange } from "../../lib/utils";
import { BiLoader } from "react-icons/bi";
import useForm from "./hooks/use-form";
import { EMPTY_SCHOOL_FORM, EMPTY_SCHOOL_FORM_ERROR } from "./libs/constants";

export default function Create({
  isOpen,
  onClose,
  onSuccess,
}) {
  const {
    form,
    setForm,
    errors,
    setErrors,
    loading,
    handleSubmit
  } = useForm()

  const handleClose = () => {
    setForm(EMPTY_SCHOOL_FORM)
    setErrors(EMPTY_SCHOOL_FORM_ERROR)
    onClose()
  }

  const handleSave = async () => {
    const success = await handleSubmit(onSuccess);
    if (success) handleClose();
  }

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Create School"
      description="Add a new school to your business."
      size="md"
      footer={
        <>
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>

          <Button
            onClick={handleSave}
          >
            {loading && (
              <BiLoader className="animate-spin" />
            )}

            {loading ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="School Name" htmlFor="name" required error={errors.name}>
          <Input
            id="name"
            name="name"
            value={form?.name ?? ""}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Enter school name."
          />
        </Field>

        <Field label="School Email" htmlFor="email" required error={errors.email}>
          <Input
            id="email"
            name="email"
            value={form?.email ?? ""}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Enter school email."
          />
        </Field>

        <Field label="School Address" htmlFor="address" required error={errors.address}>
          <Input
            id="address"
            name="address"
            value={form?.address ?? ""}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Enter school address."
          />
        </Field>

        <Field label="School Phone Number" htmlFor="phone_number" required error={errors.phone_number}>
          <Input
            id="phone_number"
            name="phone_number"
            value={form?.phone_number ?? ""}
            onChange={(e) => handleChange(e, setForm)}
            placeholder="Enter school phone_number."
          />
        </Field>
      </div>
    </Modal>
  );
}
