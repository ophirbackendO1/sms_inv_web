import ContractForm from "./components/contract-form";

export default function Edit({ id, isOpen, onClose, onSuccess }) {
  return <ContractForm id={id} isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} />;
}
