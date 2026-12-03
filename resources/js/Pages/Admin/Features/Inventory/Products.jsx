import { useEffect, useMemo, useState } from "react";
import {
  BiChevronsLeft,
  BiChevronsRight,
  BiEdit,
  BiImage,
  BiSearch,
  BiTrash,
} from "react-icons/bi";
import Badge from "../../Components/Ui/Badge";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
import Input from "../../Components/Ui/Input";
import Select, { SelectOption } from "../../Components/Ui/Select";
import {
  Table,
  TableActionButton,
  TableActionButtonGroup,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from "../../Components/Ui/Table";
import { TableSkeleton } from "../../Components/Ui/TableSkeleton";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import AdminLayout from "../../Layouts/AdminLayout";
import {
  destroyProduct,
  getCategories,
  getProducts,
} from "./api/inventory-api";
import { CatalogHeaderCard } from "./components/catalog-header-card";
import InventoryShell from "./components/inventory-shell";
import ProductFormModal from "./components/product-form-modal";
import useInventoryList from "./hooks/use-inventory-list";
import { formatCurrency, isLowStock } from "./libs/utils";

export default function Products() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data,
    loading,
    search,
    setSearch,
    filters,
    setFilter,
    fetchData,
    handleDelete,
  } = useInventoryList({
    fetcher: getProducts,
    deleter: destroyProduct,
    getDeleteTitle: () => "Delete Product",
    deleteDescription:
      "Are you sure you want to delete this product? This action cannot be undone.",
    deleteSuccessMessage: "Product deleted successfully.",
    initialFilters: { categoryId: "all", stockStatus: "all" },
  });

  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
  const visibleProducts = useMemo(
    () => products.slice((page - 1) * pageSize, page * pageSize),
    [products, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [search, filters.categoryId, filters.stockStatus]);

  useEffect(() => {
    if (data) {
      setProducts(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Products" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Products Inventory"
        countLabel={`${products.length} Total Items`}
        description="Manage specific product variants, SKUs, pricing, and stock levels with pagination."
        actionLabel="Add New Product"
        onAction={() => setShowCreate(true)}
      />

      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-44">
              <Select
                aria-label="Filter products by category"
                value={filters.categoryId}
                onChange={(e) => setFilter("categoryId", e.target.value)}
              >
                <SelectOption value="all">All Category</SelectOption>
                {categories.map((cat) => (
                  <SelectOption key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </SelectOption>
                ))}
              </Select>
            </div>

            <div className="w-64">
              <Input
                leftIcon={BiSearch}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products, SKU, or barcode"
              />
            </div>

            <div className="w-40">
              <Select
                aria-label="Filter products by stock status"
                value={filters.stockStatus}
                onChange={(e) => setFilter("stockStatus", e.target.value)}
              >
                <SelectOption value="all">All Status</SelectOption>
                <SelectOption value="in_stock">In Stock</SelectOption>
                <SelectOption value="low_stock">Low Stock</SelectOption>
                <SelectOption value="out_of_stock">Out of Stock</SelectOption>
              </Select>
            </div>
          </div>
        </div>

        {loading ? (
          <TableSkeleton columns={9} />
        ) : (
          <>
            <Table>
              <TableHeader className="bg-primary/10">
                <TableRowHeader>
                  <TableHead className="text-primary">Category</TableHead>
                  <TableHead className="text-primary">Product Name</TableHead>
                  <TableHead className="text-center text-primary">Image</TableHead>
                  <TableHead className="text-center text-primary">UOM</TableHead>
                  <TableHead className="text-primary">Bar Code</TableHead>
                  <TableHead className="text-right text-primary">
                    Stock In Hand
                  </TableHead>
                  <TableHead className="text-right text-primary">
                    Cost Price
                  </TableHead>
                  <TableHead className="text-right text-primary">
                    Sales Price
                  </TableHead>
                  <TableHead className="text-center text-primary">Action</TableHead>
                </TableRowHeader>
              </TableHeader>

              <TableBody>
                {visibleProducts.length > 0 ? (
                  visibleProducts.map((product) => {
                    const low = isLowStock(product);
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="text-sm text-foreground/85">
                          {product.category_name}
                        </TableCell>

                        <TableCell>
                          <p className="text-sm font-bold text-foreground">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            SKU: {product.sku}
                          </p>
                        </TableCell>

                        <TableCell className="text-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="mx-auto size-10 rounded-lg border border-border object-cover"
                            />
                          ) : (
                            <span className="mx-auto flex size-10 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                              <BiImage size={18} />
                            </span>
                          )}
                        </TableCell>

                        <TableCell className="text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-sm font-medium text-foreground">
                              {product.unit}
                            </span>
                            <Badge
                              variant="success"
                              size="sm"
                              rounded="full"
                              className="px-2 py-0.5 text-[10px]"
                            >
                              Base
                            </Badge>
                          </div>
                        </TableCell>

                        <TableCell className="text-sm text-muted-foreground tabular-nums">
                          {product.barcode || "-"}
                        </TableCell>

                        <TableCell className="text-right tabular-nums">
                          <p
                            className={`text-sm font-bold ${
                              low
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-foreground"
                            }`}
                          >
                            {product.stock}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Min: {product.min_limit}
                          </p>
                        </TableCell>

                        <TableCell className="text-right text-sm font-medium tabular-nums">
                          {formatCurrency(product.cost_price)}
                        </TableCell>

                        <TableCell className="text-right text-sm font-semibold text-foreground tabular-nums">
                          {formatCurrency(product.selling_price)}
                        </TableCell>

                        <TableCell>
                          <TableActionButtonGroup>
                            <TableActionButton
                              icon={BiEdit}
                              aria-label={`Edit ${product.name}`}
                              onClick={() => setEditingId(product.id)}
                              className="text-indigo-500 hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-indigo-400"
                            />
                            <TableActionButton
                              icon={BiTrash}
                              aria-label={`Delete ${product.name}`}
                              onClick={() => handleDelete(product)}
                              className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
                            />
                          </TableActionButtonGroup>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-20 text-center text-sm font-semibold text-muted-foreground"
                    >
                      No products found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {products.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>
                    Page {page} of {pageCount}
                  </span>
                  <div className="w-24">
                    <Select
                      aria-label="Rows per page"
                      value={String(pageSize)}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                    >
                      <SelectOption value="10">10</SelectOption>
                      <SelectOption value="20">20</SelectOption>
                      <SelectOption value="50">50</SelectOption>
                    </Select>
                  </div>
                  <span>Rows per page</span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    aria-label="Previous page"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                  >
                    <BiChevronsLeft />
                  </Button>
                  <Button
                    variant="outline"
                    aria-label="Next page"
                    disabled={page >= pageCount}
                    onClick={() =>
                      setPage((value) => Math.min(pageCount, value + 1))
                    }
                  >
                    <BiChevronsRight />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <ProductFormModal
        isOpen={showCreate}
        categories={categories}
        onClose={() => setShowCreate(false)}
        onSuccess={fetchData}
      />

      <ProductFormModal
        id={editingId}
        isOpen={editingId !== null}
        categories={categories}
        onClose={() => setEditingId(null)}
        onSuccess={fetchData}
      />
    </div>
  );
}

Products.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
