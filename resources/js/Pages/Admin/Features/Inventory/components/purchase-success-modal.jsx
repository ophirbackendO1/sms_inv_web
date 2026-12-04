import { BiCheckCircle } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Modal from "../../../Components/Ui/Modal";

/**
 * Confirmation modal shown after creating, receiving, or cancelling a purchase order.
 */
export default function PurchaseSuccessModal({ isOpen, message, onClose }) {
  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="sm"
      title={
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <BiCheckCircle size={22} />
          </span>
          <span>
            <span className="block text-base font-bold text-emerald-600 dark:text-emerald-400">
              Success
            </span>
            <span className="block text-xs font-normal text-muted-foreground">
              Operation completed successfully
            </span>
          </span>
        </span>
      }
      footer={
        <Button type="button" onClick={onClose} className="w-full">
          Got it
        </Button>
      }
    >
      <p className="text-sm font-medium text-foreground">
        {message || "Purchase Order created successfully!"}
      </p>
    </Modal>
  );
}
