import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { BiPlus, BiSearch } from "react-icons/bi";

import PageHeader from "../../Components/App/PageHeader";
import Button from "../../Components/Ui/Button";
import Input from "../../Components/Ui/Input";
import Select, { SelectOption } from "../../Components/Ui/Select";
import AdminLayout from "../../Layouts/AdminLayout";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";

import useList from "./hooks/use-list";
import DataTable from "./components/data-table";
import Create from "./Create";
import Edit from "./Edit";
import { CONTRACT_STATUSES } from "./libs/constants";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs();

  const {
    data,
    search,
    loading,
    setSearch,
    filteredStatus,
    setFilteredStatus,
    handleDelete,
    refetch,
  } = useList();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingContractId, setEditingContractId] = useState(null);

  useEffect(() => {
    setBreadcrumbs([{ label: "Contracts" }]);

    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);

  const handleView = (id) => {
    router.visit(`/admin/contracts/${id}`);
  };

  const handlePrint = (id) => {
    router.visit(`/admin/contracts/${id}/print`);
  };

  const handleCreateSuccess = async () => {
    await refetch();
    setShowCreateForm(false);
  };

  const handleEditSuccess = async () => {
    await refetch();
    setEditingContractId(null);
  };

  const handleStatusChange = (event) => {
    setFilteredStatus(event.target.value);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  return (
    <>
      <PageHeader
        title="Contracts"
        description="View and manage school contracts."
      />

      <div className="mt-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex w-full max-w-md items-center gap-3">
            <div className="w-full max-w-sm">
              <Input
                leftIcon={BiSearch}
                value={search}
                onChange={handleSearchChange}
                placeholder="Search contracts..."
              />
            </div>

            <div className="w-40 shrink-0">
              <Select
                value={filteredStatus}
                onChange={handleStatusChange}
                aria-label="Filter contracts by status"
              >
                <SelectOption value="all">All</SelectOption>

                {CONTRACT_STATUSES.map((status) => (
                  <SelectOption key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectOption>
                ))}
              </Select>
            </div>
          </div>

          <Button
            icon={BiPlus}
            onClick={() => setShowCreateForm(true)}
          >
            Add Contract
          </Button>
        </div>

        <DataTable
          data={data}
          loading={loading}
          onView={handleView}
          onPrint={handlePrint}
          onEdit={setEditingContractId}
          onDelete={handleDelete}
        />
      </div>

      {showCreateForm && (
        <Create
          isOpen
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {editingContractId !== null && (
        <Edit
          id={editingContractId}
          isOpen
          onClose={() => setEditingContractId(null)}
          onSuccess={handleEditSuccess}
        />
      )}
    </>
  );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;