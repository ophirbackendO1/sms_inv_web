import { BiTrash, BiLoader } from "react-icons/bi";
import Button from "../Ui/Button";

export default function DeleteConfirmationModal({
  open,
  onClose,
  onConfirm,
  title = "Are you sure you want to delete?",
  description = "This action cannot be undone.",
  loading = false,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-background shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <BiTrash size={28} />
          </div>

          <h2 className="text-lg font-semibold text-foreground">
            {title}
          </h2>

          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4">
          <Button
            type="button"
            onClick={onClose}
            disabled={loading}
            variant="secondary"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            variant="destructive"
          >
            {loading ? (
              <>
                <BiLoader className="animate-spin" size={16} />
                Deleting...
              </>
            ) : (
              <>
                <BiTrash size={16} />
                Delete
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}