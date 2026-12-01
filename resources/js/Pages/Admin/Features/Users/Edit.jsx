import Button from "../../Components/Ui/Button";
import Modal from "../../Components/Ui/Modal";
import Field from "../../Components/Ui/Field";
import Input from "../../Components/Ui/Input";
import Select, { SelectOption } from "../../Components/Ui/Select";
import { schools } from "../../Database/schools";
import { handleChange } from "../../lib/utils";
import { BiLoader } from "react-icons/bi";
import useForm from "./hooks/use-form";
import { EMPTY_USER_FORM, EMPTY_USER_FORM_ERROR } from "./libs/constants";

export default function Edit({ id, isOpen, onClose, onSuccess }) {
  const { form, setForm, errors, setErrors, loading, handleSubmit } = useForm(id);

  const handleClose = () => {
    setForm(EMPTY_USER_FORM);
    setErrors(EMPTY_USER_FORM_ERROR);
    onClose();
  };

  const handleSave = async () => {
    const success = await handleSubmit(onSuccess);
    if (success) handleClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title="Edit User"
      description="Edit your user here."
      size="md"
      footer={
        <>
          <Button onClick={handleClose} variant="secondary">Cancel</Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading && <BiLoader className="animate-spin" />}
            {loading ? "Updating..." : "Update"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="School" htmlFor="school_id" required error={errors.school_id}>
          <Select id="school_id" name="school_id" value={form.school_id} onChange={(e) => handleChange(e, setForm)} placeholder="Select school" error={errors.school_id}>
            {schools.map((school) => <SelectOption key={school.id} value={school.id}>{school.name}</SelectOption>)}
          </Select>
        </Field>

        <Field label="Name" htmlFor="name" required error={errors.name}>
          <Input id="name" name="name" value={form.name} onChange={(e) => handleChange(e, setForm)} placeholder="Enter name." />
        </Field>

        <Field label="Username" htmlFor="username" required error={errors.username}>
          <Input id="username" name="username" value={form.username} onChange={(e) => handleChange(e, setForm)} placeholder="Enter username." />
        </Field>

        <Field label="Email" htmlFor="email" required error={errors.email}>
          <Input id="email" name="email" type="email" value={form.email} onChange={(e) => handleChange(e, setForm)} placeholder="Enter email." />
        </Field>
      </div>
    </Modal>
  );
}
