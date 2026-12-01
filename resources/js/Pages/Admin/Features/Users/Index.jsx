import { BiPlus, BiSearch } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import { useEffect, useState } from "react";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import Input from "../../Components/Ui/Input";
import Button from "../../Components/Ui/Button";
import useUserList from "./hooks/use-user-list";
import UserTable from "./components/user-table";
import Create from "./Create";
import Edit from "./Edit";
import useUserDetail from "./hooks/use-user-detail";
import View from "./View";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs()

  const {
    users,
    search,
    loading,
    setSearch,
    handleDeleteUser,
    refetch,
  } = useUserList()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingUserId, setEditingUserId] = useState(null)
  const {
    selectedUserId,
    selectedUser,
    isOpen: isViewOpen,
    loading: viewLoading,
    notFound: viewNotFound,
    openUser,
    closeModal,
  } = useUserDetail()

  /**
   * Page breadcrumb setup
   */
  useEffect(() => {
    setBreadcrumbs([
      { label: "Users" }
    ])

    return () => setBreadcrumbs([])
  }, [setBreadcrumbs])

  return (
    <>
      {/* Page header */}
      <PageHeader title="Users" description="View your users list here." />

      {/* Page content */}
      <div className="mt-6">

        {/* Table action bar */}
        <div className="flex items-center justify-between gap-4 mb-4">
          {/* Filter search input */}
          <div className="w-full max-w-sm">
            <Input leftIcon={BiSearch} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search user by name..." />
          </div>

          {/* Create form trigger */}
          <Button icon={BiPlus} onClick={() => setShowCreateForm(true)}>New User</Button>
        </div>

        {/* DATA TABLE */}
        <UserTable
          users={users}
          loading={loading}
          onView={openUser}
          onEdit={setEditingUserId}
          onDelete={handleDeleteUser}
        />
      </div>

      <Create
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={refetch}
      />

      <Edit
        id={editingUserId}
        isOpen={editingUserId !== null}
        onClose={() => setEditingUserId(null)}
        onSuccess={refetch}
      />

      <View
        isOpen={isViewOpen}
        userId={selectedUserId}
        user={selectedUser}
        loading={viewLoading}
        notFound={viewNotFound}
        onClose={closeModal}
      />
    </>
  )
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>
