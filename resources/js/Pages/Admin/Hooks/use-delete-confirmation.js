import { useContext } from "react";
import { DeleteConfirmationContext } from "../Contexts/DeleteConfirmationContext";

export default function useDeleteConfirmation() {
  const context = useContext(DeleteConfirmationContext)

  if (!context) {
    throw new Error("useDeleteConfirmation() must be used under DeleteConfirmationProvider.")
  }

  return context
}