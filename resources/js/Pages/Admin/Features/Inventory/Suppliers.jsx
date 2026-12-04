import { useEffect, useState } from "react";
import {
  BiEdit,
  BiEnvelope,
  BiMap,
  BiPhone,
  BiSearch,
  BiTrash,
} from "react-icons/bi";
import { LuTruck } from "react-icons/lu";
import Card from "../../Components/Ui/Card";
import Input from "../../Components/Ui/Input";
import { TableActionButton } from "../../Components/Ui/Table";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import AdminLayout from "../../Layouts/AdminLayout";
import { destroySupplier, getSuppliers } from "./api/inventory-api";
import {
  CardGridSkeleton,
  CatalogHeaderCard,
} from "./components/catalog-header-card";
import InventoryShell from "./components/inventory-shell";
import SupplierFormModal from "./components/supplier-form-modal";
import useInventoryList from "./hooks/use-inventory-list";
import { formatCreatedTimestamp } from "./libs/utils";

export default function Suppliers() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [suppliers, setSuppliers] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const {
    data,
    loading,
    search,
    setSearch,
    fetchData,
    handleDelete,
  } = useInventoryList({
    fetcher: getSuppliers,
    deleter: destroySupplier,
    getDeleteTitle: () => "Delete Supplier",
    deleteDescription:
      "Are you sure you want to delete this supplier? This action cannot be undone.",
    deleteSuccessMessage: "Supplier deleted successfully.",
  });

  useEffect(() => {
    if (data) {
      setSuppliers(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Suppliers" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Suppliers Directory"
        countLabel={`${suppliers.length} ${suppliers.length === 1 ? "Supplier" : "Suppliers"}`}
        description="Manage supplier profiles, payment terms, and contact information."
        actionLabel="Add New Supplier"
        onAction={() => setShowCreate(true)}
      />

      <Card className="p-5">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={BiSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by supplier name, contact person"
          />
        </div>

        {loading ? (
          <CardGridSkeleton count={2} />
        ) : suppliers.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {suppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background/40 p-4 shadow-xs transition-shadow hover:shadow-md dark:bg-muted/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <LuTruck size={18} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-foreground">
                          {supplier.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Supplier
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <TableActionButton
                        icon={BiEdit}
                        aria-label={`Edit ${supplier.name}`}
                        onClick={() => setEditingId(supplier.id)}
                        className="text-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-indigo-400"
                      />
                      <TableActionButton
                        icon={BiTrash}
                        aria-label={`Delete ${supplier.name}`}
                        onClick={() => handleDelete(supplier)}
                        className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
                      />
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 rounded-lg border border-border/50 bg-muted/40 p-3 text-xs">
                    <div className="flex items-center gap-2">
                      <BiPhone
                        size={14}
                        className="shrink-0 text-muted-foreground"
                      />
                      <span className="font-semibold text-foreground tabular-nums">
                        {supplier.phone}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BiEnvelope
                        size={14}
                        className="shrink-0 text-muted-foreground"
                      />
                      <span
                        className={
                          supplier.email
                            ? "truncate text-foreground/85"
                            : "text-muted-foreground"
                        }
                      >
                        {supplier.email || "No Email"}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <BiMap
                        size={14}
                        className="mt-0.5 shrink-0 text-muted-foreground"
                      />
                      <span
                        className={
                          supplier.address
                            ? "text-foreground/85"
                            : "text-muted-foreground"
                        }
                      >
                        {supplier.address || "No Address"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground tabular-nums">
                  Added: {formatCreatedTimestamp(supplier.created_at)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-border p-10 text-center text-sm font-medium text-muted-foreground">
            No suppliers found.
          </div>
        )}
      </Card>

      <SupplierFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={fetchData}
      />

      <SupplierFormModal
        id={editingId}
        isOpen={editingId !== null}
        onClose={() => setEditingId(null)}
        onSuccess={fetchData}
      />
    </div>
  );
}

Suppliers.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
