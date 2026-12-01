import Button from "../../Components/Ui/Button";
import Modal from "../../Components/Ui/Modal";
import UserDetailSkeleton from "./components/detail-skeleton";
import { USER_INFORMATION_FIELDS } from "./libs/constants";
import { displayValue } from "./libs/utils";

export default function View({
  isOpen,
  userId,
  user,
  loading,
  notFound,
  onClose,
}) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="User Detail"
      description={notFound ? "The selected user could not be found." : "View user information."}
      size="xl"
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      {loading ? (
        <UserDetailSkeleton fields={USER_INFORMATION_FIELDS} />
      ) : notFound ? (
        <p className="text-sm text-muted-foreground">
          No user was found for ID {String(userId ?? "—")}.
        </p>
      ) : user ? (
        <dl className="grid gap-5 sm:grid-cols-2">
          {USER_INFORMATION_FIELDS.map((field) => (
            <div key={field.key} className="min-w-0 space-y-1 p-2">
              <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
              <dd className="break-words text-base font-semibold text-foreground">
                {displayValue(user[field.key])}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Modal>
  );
}
