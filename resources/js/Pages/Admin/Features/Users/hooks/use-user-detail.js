import { useCallback, useEffect, useState } from "react";
import { users } from "../../../Database/users";
import { show } from "../api/user-api";
import { toast } from "react-toastify";

export default function useUserDetail() {
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const fetchUser = async () => {
    setLoading(true)
    try {
      const res = await show(selectedUserId)

      if (res) {
        setSelectedUser(res)
      } else {
        setNotFound(true)
      }
    } catch (error) {
      toast.error("Failed to fetch user.")
    } finally {
      setLoading(false)
    }
  }

  const openUser = useCallback((id) => {
    setSelectedUserId(id);
    setSelectedUser(null);
    setNotFound(false);
    setLoading(true);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setSelectedUserId(null);
    setSelectedUser(null);
    setLoading(false);
    setNotFound(false);
  }, []);

  useEffect(() => {
    if (!isOpen || selectedUserId === null) return;
    fetchUser();
  }, [isOpen, selectedUserId]);

  return {
    selectedUserId,
    selectedUser,
    isOpen,
    loading,
    notFound,
    openUser,
    closeModal,
  };
}
