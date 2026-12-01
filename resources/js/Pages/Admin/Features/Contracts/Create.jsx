import ContractForm from "./components/contract-form";

export default function Create({ isOpen, onClose, onSuccess }) {
  return <ContractForm isOpen={isOpen} onClose={onClose} onSuccess={onSuccess} />;
}
