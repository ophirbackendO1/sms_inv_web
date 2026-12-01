import { BiPlus, BiSearch } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import Input from "../../Components/Ui/Input";
import Button from "../../Components/Ui/Button";
import useList from "./hooks/use-list";
import DataTable from "./components/data-table";
import Create from "./Create";
import Edit from "./Edit";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs()

  const {
    data,
    search,
    loading,
    refetch,
    setSearch,
    handleDelete,
  } = useList()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingSchoolId, setEditingSchoolId] = useState(null)

  const handleEdit = (id) => {
    setEditingSchoolId(id)
  }

  /**
   * Page breadcrumb setup
   */
  useEffect(() => {
    setBreadcrumbs([
      { label: "Schools" }
    ])

    return () => setBreadcrumbs([])
  }, [setBreadcrumbs])

  return (
    <>
      {/* Page header */}
      <PageHeader title="Schools" description="View your schools list here." />

      {/* Page content */}
      <div className="mt-6">

        {/* Table action bar */}
        <div className="flex items-center justify-between gap-4 mb-4">
          {/* Filter search input */}
          <div className="w-full max-w-sm">
            <Input leftIcon={BiSearch} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search schools by name..." />
          </div>

          {/* Create form trigger */}
          <Button
            icon={BiPlus}
            onClick={() => setShowCreateForm(true)}
          >
            New School
          </Button>
        </div>

        {/* DATA TABLE */}
        <DataTable
          data={data}
          loading={loading}
          onView={(id) => router.visit(`/admin/schools/${id}`)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      <Create
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={refetch}
      />

      <Edit
        id={editingSchoolId}
        isOpen={!!editingSchoolId}
        onClose={() => setEditingSchoolId(null)}
        onSuccess={refetch}
      />
    </>
  )
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>
