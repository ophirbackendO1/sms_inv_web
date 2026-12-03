import { useEffect, useState } from "react";
import { BiEdit, BiSearch, BiTag, BiTrash } from "react-icons/bi";
import Card from "../../Components/Ui/Card";
import Input from "../../Components/Ui/Input";
import { TableActionButton } from "../../Components/Ui/Table";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import AdminLayout from "../../Layouts/AdminLayout";
import { destroyCategory, getCategories } from "./api/inventory-api";
import {
  CardGridSkeleton,
  CatalogHeaderCard,
} from "./components/catalog-header-card";
import CategoryFormModal from "./components/category-form-modal";
import InventoryShell from "./components/inventory-shell";
import useInventoryList from "./hooks/use-inventory-list";
import { formatCreatedTimestamp } from "./libs/utils";

export default function Categories() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [categories, setCategories] = useState([]);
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
    fetcher: getCategories,
    deleter: destroyCategory,
    getDeleteTitle: () => "Delete Category",
    deleteDescription:
      "Are you sure you want to delete this category? This action cannot be undone.",
    deleteSuccessMessage: "Category deleted successfully.",
  });

  useEffect(() => {
    if (data) {
      setCategories(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Categories" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Categories Management"
        countLabel={`${categories.length} ${categories.length === 1 ? "Category" : "Categories"}`}
        description="Organize products into categories for efficient inventory tracking."
        actionLabel="Add New Category"
        onAction={() => setShowCreate(true)}
      />

      <Card className="p-5">
        <div className="w-full max-w-xs">
          <Input
            leftIcon={BiSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Category"
          />
        </div>

        {loading ? (
          <CardGridSkeleton />
        ) : categories.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-background/40 p-4 shadow-xs transition-shadow hover:shadow-md dark:bg-muted/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BiTag size={18} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-foreground">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Category · {cat.product_count}{" "}
                          {cat.product_count === 1 ? "item" : "items"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <TableActionButton
                        icon={BiEdit}
                        aria-label={`Edit ${cat.name}`}
                        onClick={() => setEditingId(cat.id)}
                        className="text-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-indigo-400"
                      />
                      <TableActionButton
                        icon={BiTrash}
                        aria-label={`Delete ${cat.name}`}
                        onClick={() => handleDelete(cat)}
                        className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
                      />
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-foreground/85">
                    {cat.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground tabular-nums">
                  Created: {formatCreatedTimestamp(cat.created_at)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-border p-10 text-center text-sm font-medium text-muted-foreground">
            No categories found.
          </div>
        )}
      </Card>

      <CategoryFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={fetchData}
      />

      <CategoryFormModal
        id={editingId}
        isOpen={editingId !== null}
        onClose={() => setEditingId(null)}
        onSuccess={fetchData}
      />
    </div>
  );
}

Categories.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
