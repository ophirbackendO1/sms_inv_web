import { useEffect, useState } from "react";
import { BiEdit, BiRuler, BiSearch, BiTrash } from "react-icons/bi";
import Card from "../../Components/Ui/Card";
import Input from "../../Components/Ui/Input";
import { TableActionButton } from "../../Components/Ui/Table";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import AdminLayout from "../../Layouts/AdminLayout";
import { destroyUnit, getUnits } from "./api/inventory-api";
import {
  CardGridSkeleton,
  CatalogHeaderCard,
} from "./components/catalog-header-card";
import InventoryShell from "./components/inventory-shell";
import UnitFormModal from "./components/unit-form-modal";
import useInventoryList from "./hooks/use-inventory-list";

export default function Units() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [units, setUnits] = useState([]);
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
    fetcher: getUnits,
    deleter: destroyUnit,
    getDeleteTitle: () => "Delete Unit",
    deleteDescription:
      "Are you sure you want to delete this unit? This action cannot be undone.",
    deleteSuccessMessage: "Unit of measure deleted successfully.",
  });

  useEffect(() => {
    if (data) {
      setUnits(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Units of Measure" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Unit of Measure (UOM)"
        countLabel={`${units.length} ${units.length === 1 ? "Unit" : "Units"}`}
        description="Manage measurement units for products, purchasing, and sales inventory."
        actionLabel="Add New Unit"
        onAction={() => setShowCreate(true)}
      />

      <Card className="p-5">
        <div className="w-full max-w-xs">
          <Input
            leftIcon={BiSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search units or symbols"
          />
        </div>

        {loading ? (
          <CardGridSkeleton />
        ) : units.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {units.map((unit) => (
              <div
                key={unit.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background/40 p-4 shadow-xs transition-shadow hover:shadow-md dark:bg-muted/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <BiRuler size={18} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-foreground">
                        {unit.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Unit of Measure
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <TableActionButton
                      icon={BiEdit}
                      aria-label={`Edit ${unit.name}`}
                      onClick={() => setEditingId(unit.id)}
                      className="text-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-indigo-400"
                    />
                    <TableActionButton
                      icon={BiTrash}
                      aria-label={`Delete ${unit.name}`}
                      onClick={() => handleDelete(unit)}
                      className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <span className="inline-flex items-center rounded-md border border-dashed border-primary/40 bg-primary/5 px-2.5 py-1 text-xs font-medium text-foreground/85">
                    Symbol: {unit.code}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-border p-10 text-center text-sm font-medium text-muted-foreground">
            No units of measure found.
          </div>
        )}
      </Card>

      <UnitFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={fetchData}
      />

      <UnitFormModal
        id={editingId}
        isOpen={editingId !== null}
        onClose={() => setEditingId(null)}
        onSuccess={fetchData}
      />
    </div>
  );
}

Units.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
