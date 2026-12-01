// import { useState } from "react";
// import { DeleteConfirmationContext } from "../Contexts/DeleteConfirmationContext";
// import Modal from "../Components/Ui/Modal";
// import Button from "../Components/Ui/Button";
// import { BiLoader } from "react-icons/bi";

// export default function DeleteConfirmationProvider({ children }) {
//   const [isOpen, setIsOpen] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [config, setConfig] = useState(null)

//   const requestConfirmation = ({
//     title = "Are you sure want to delete",
//     description = "This action cannot be undone.",
//     onConfirm
//   }) => {
//     setIsOpen(true)
//     setConfig({
//       title,
//       description,
//       onConfirm,
//     })
//   }

//   const closeConfirmation = () => {
//     setIsOpen(false)
//     setConfig(null)
//   }

//   const handleConfirm = async () => {
//     if (!config?.onConfirm) {
//       closeConfirmation();
//       return;
//     }
//     try {
//       setLoading(true);
//       await config.onConfirm();
//       closeConfirmation();
//     } catch (error) {
//       console.error("Confirmation action failed:", error);
//       toast.error(
//         error.response?.data?.message ||
//         error.message ||
//         "Something went wrong."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <DeleteConfirmationContext.Provider
//       value={{
//         isOpen,
//         config,
//         requestConfirmation,
//         closeConfirmation,
//         handleConfirm,
//       }}>
//       {children}
//       <Modal
//         open={isOpen}
//         onClose={closeConfirmation}
//         title={config?.title ?? 'Title'}
//         description={config?.description ?? 'Descrription'}
//         size="md"
//         footer={
//           <>
//             <Button variant="secondary" onClick={closeConfirmation}>Cancel</Button>
//             <Button variant="destructive" onClick={handleConfirm}>
//               {loading && <BiLoader className="animate-spin" />}
//               {loading ? 'Deleting' : 'Confirm'}</Button>
//           </>
//         }
//       />
//     </DeleteConfirmationContext.Provider>
//   )
// }


import { useState } from "react";
import { toast } from "react-toastify";
import { BiTrash, BiLoader } from "react-icons/bi";

import { DeleteConfirmationContext } from "../Contexts/DeleteConfirmationContext";
import Modal from "../Components/Ui/Modal";
import Button from "../Components/Ui/Button";
import DeleteConfirmationModal from "../Components/App/DeleteConfirmationModal";

export default function DeleteConfirmationProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState(null);

  const requestConfirmation = ({
    title = "Delete this item?",
    description = "This action cannot be undone.",
    confirmText = "Delete",
    onConfirm,
  }) => {
    setConfig({
      title,
      description,
      confirmText,
      onConfirm,
    });

    setIsOpen(true);
  };

  const closeConfirmation = () => {
    if (loading) return;

    setIsOpen(false);
    setConfig(null);
  };

  const handleConfirm = async () => {
    if (!config?.onConfirm) {
      closeConfirmation();
      return;
    }

    try {
      setLoading(true);
      await config.onConfirm();

      setIsOpen(false);
      setConfig(null);
    } catch (error) {
      console.error("Confirmation action failed:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DeleteConfirmationContext.Provider
      value={{
        isOpen,
        config,
        requestConfirmation,
        closeConfirmation,
        handleConfirm,
      }}
    >
      {children}

      <DeleteConfirmationModal
        open={isOpen}
        onClose={closeConfirmation}
        onConfirm={handleConfirm}
        title={config?.title}
        description={config?.description}
        loading={loading}
      />
    </DeleteConfirmationContext.Provider>
  );
}
