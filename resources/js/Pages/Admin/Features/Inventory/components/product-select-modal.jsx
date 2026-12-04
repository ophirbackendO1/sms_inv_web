import { useEffect, useMemo, useState } from "react";
import { BiCheckCircle, BiSearch } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Input from "../../../Components/Ui/Input";
import Modal from "../../../Components/Ui/Modal";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import Skeleton from "../../../Components/Ui/Skeleton";
import { getCategories, getProducts } from "../api/inventory-api";
import { formatCurrency } from "../libs/utils";
import PurchaseProductThumb from "./purchase-product-thumb";

/**
 * Multi-select product picker modal for adding items to a purchase order.
 */
export default function ProductSelectModal({
  isOpen,
  selectedProductIds = [],
  onClose,
  onConfirm,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (!isOpen) return;

    setSearch("");
    setCategoryId("all");
    setSelectedIds(selectedProductIds.map((id) => Number(id)));

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [productList, categoryList] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);
        if (!active) return;
        setProducts(productList);
        setCategories(categoryList);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [isOpen, selectedProductIds]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        categoryId === "all" ||
        Number(product.category_id) === Number(categoryId);
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        String(product.name ?? "").toLowerCase().includes(query) ||
        String(product.sku ?? "").toLowerCase().includes(query)
      );
    });
  }, [products, search, categoryId]);

  const toggleProduct = (productId) => {
    const id = Number(productId);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDone = () => {
    const selectedProducts = products.filter((product) =>
      selectedIds.includes(Number(product.id))
    );
    onConfirm?.(selectedProducts);
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Select Products"
      size="lg"
      footer={
        <Button type="button" onClick={handleDone} className="w-full">
          {selectedIds.length > 0
            ? `Done Selecting (${selectedIds.length})`
            : "Done Selecting"}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              leftIcon={BiSearch}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name or SKU"
            />
          </div>
          <Select
            aria-label="Filter products by category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <SelectOption value="all">Filter by category</SelectOption>
            {categories.map((cat) => (
              <SelectOption key={cat.id} value={String(cat.id)}>
                {cat.name}
              </SelectOption>
            ))}
          </Select>
        </div>

        <div className="max-h-[48vh] space-y-2.5 overflow-y-auto pr-1">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-xl border border-border p-3.5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
                <Skeleton className="h-4 w-24" />
              </div>
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isSelected = selectedIds.includes(Number(product.id));
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => toggleProduct(product.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/30"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <PurchaseProductThumb
                      image={product.image}
                      name={product.name}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        SKU: {product.sku} | Stock: {product.stock} {product.unit}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-bold text-foreground tabular-nums">
                      {formatCurrency(product.cost_price)}
                    </span>
                    {isSelected && (
                      <BiCheckCircle
                        size={20}
                        className="shrink-0 text-primary"
                      />
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No products match your search.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
