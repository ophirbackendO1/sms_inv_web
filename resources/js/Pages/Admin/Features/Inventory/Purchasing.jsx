import { useEffect, useMemo, useState } from "react";
import {
  BiChevronsLeft,
  BiChevronsRight,
  BiDownload,
  BiSearch,
  BiShow,
} from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
import Field from "../../Components/Ui/Field";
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
import { getPurchaseOrders, getSuppliers } from "./api/inventory-api";
import { CatalogHeaderCard } from "./components/catalog-header-card";
import InventoryShell from "./components/inventory-shell";
import InventoryStatusBadge from "./components/inventory-status-badge";
import PurchaseDateInput from "./components/purchase-date-input";
import PurchaseOrderDetailModal from "./components/purchase-order-detail-modal";
import PurchaseOrderFormModal from "./components/purchase-order-form-modal";
import PurchaseSuccessModal from "./components/purchase-success-modal";
import useInventoryList from "./hooks/use-inventory-list";
import { PO_FILTER_STATUSES } from "./libs/constants";
import { formatCurrency, formatDashDate } from "./libs/utils";

function escapeCsvValue(value) {
  const str = String(value ?? "");
  return `"${str.replaceAll('"', '""')}"`;
}

export default function Purchasing() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [viewingId, setViewingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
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
  } = useInventoryList({
    fetcher: getPurchaseOrders,
    initialFilters: { status: "all", date: "", supplierId: "all" },
  });

  const pageCount = Math.max(1, Math.ceil(orders.length / pageSize));
  const visibleOrders = useMemo(
    () => orders.slice((page - 1) * pageSize, page * pageSize),
    [orders, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [search, filters.status, filters.date, filters.supplierId]);

  useEffect(() => {
    if (data) {
      setOrders(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Purchasing" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  useEffect(() => {
    getSuppliers().then(setSuppliers).catch(() => {});
  }, []);

  const handleDownloadCsv = () => {
    if (orders.length === 0) {
      toast.info("No purchase orders to download.");
      return;
    }

    const headers = [
      "PO Number",
      "Order Date",
      "Supplier",
      "Status",
      "Items",
      "Total Amount (MMK)",
    ];
    const rows = orders.map((order) => [
      order.po_number,
      formatDashDate(order.order_date),
      order.supplier_name,
      order.status,
      order.item_count,
      order.total_amount,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvValue).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `purchase-orders-${filters.date || "all"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Purchase orders downloaded.");
  };

  const handleOrderCreated = async () => {
    await fetchData();
    setSuccessMessage("Purchase Order created successfully!");
  };

  const handleOrderUpdated = async (_updatedOrder, message) => {
    await fetchData();
    setSuccessMessage(message || "Purchase Order updated successfully!");
  };

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Purchase Orders List"
        countLabel={`${orders.length} ${orders.length === 1 ? "Order" : "Orders"}`}
        description="Manage vendor purchases, supply tracking, and receiving items seamlessly using a balanced list view."
        actionLabel="Create PO"
        onAction={() => setShowCreate(true)}
        extraActions={
          <Button
            type="button"
            variant="outline"
            icon={BiDownload}
            onClick={handleDownloadCsv}
          >
            Download
          </Button>
        }
      />

      <Card className="space-y-4 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search" htmlFor="po-filter-search">
            <Input
              id="po-filter-search"
              leftIcon={BiSearch}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PO number or supplier"
            />
          </Field>

          <Field label="Status" htmlFor="po-filter-status">
            <Select
              id="po-filter-status"
              aria-label="Filter purchase orders by status"
              value={filters.status}
              onChange={(e) => setFilter("status", e.target.value)}
            >
              <SelectOption value="all">All Status</SelectOption>
              {PO_FILTER_STATUSES.map((item) => (
                <SelectOption key={item.value} value={item.value}>
                  {item.label}
                </SelectOption>
              ))}
            </Select>
          </Field>

          <Field label="Reference Date" htmlFor="po-filter-date">
            <PurchaseDateInput
              id="po-filter-date"
              ariaLabel="Filter purchase orders by reference date"
              value={filters.date}
              onChange={(val) => setFilter("date", val)}
              placeholder="All dates"
              clearable
            />
          </Field>

          <Field label="Supplier" htmlFor="po-filter-supplier">
            <Select
              id="po-filter-supplier"
              aria-label="Filter purchase orders by supplier"
              value={filters.supplierId}
              onChange={(e) => setFilter("supplierId", e.target.value)}
            >
              <SelectOption value="all">All Suppliers</SelectOption>
              {suppliers.map((supplier) => (
                <SelectOption key={supplier.id} value={String(supplier.id)}>
                  {supplier.name}
                </SelectOption>
              ))}
            </Select>
          </Field>
        </div>

        {loading ? (
          <TableSkeleton columns={6} />
        ) : (
          <>
            <Table>
              <TableHeader className="bg-primary/10">
                <TableRowHeader>
                  <TableHead className="text-primary">PO Number</TableHead>
                  <TableHead className="text-primary">Order Date</TableHead>
                  <TableHead className="text-primary">Supplier</TableHead>
                  <TableHead className="text-primary">Status</TableHead>
                  <TableHead className="text-right text-primary">
                    Total Amount
                  </TableHead>
                  <TableHead className="text-center text-primary">
                    Actions
                  </TableHead>
                </TableRowHeader>
              </TableHeader>

              <TableBody>
                {visibleOrders.length > 0 ? (
                  visibleOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="text-sm font-bold text-foreground">
                        {order.po_number}
                      </TableCell>

                      <TableCell className="text-sm text-foreground/85 tabular-nums">
                        {formatDashDate(order.order_date)}
                      </TableCell>

                      <TableCell className="text-sm text-foreground">
                        {order.supplier_name}
                      </TableCell>

                      <TableCell>
                        <InventoryStatusBadge
                          status={order.status}
                          size="sm"
                          rounded="full"
                        />
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        <p className="text-sm font-semibold text-foreground">
                          {formatCurrency(order.total_amount)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {order.item_count}{" "}
                          {order.item_count === 1 ? "item" : "items"}
                        </p>
                      </TableCell>

                      <TableCell>
                        <TableActionButtonGroup>
                          <TableActionButton
                            icon={BiShow}
                            aria-label={`View ${order.po_number}`}
                            onClick={() => setViewingId(order.id)}
                            className="bg-primary/10 text-primary hover:bg-primary/20"
                          />
                        </TableActionButtonGroup>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-20 text-center text-sm font-semibold text-muted-foreground"
                    >
                      No purchase orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {orders.length > 0 && (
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

      <PurchaseOrderFormModal
        isOpen={showCreate}
        suppliers={suppliers}
        onClose={() => setShowCreate(false)}
        onSuccess={handleOrderCreated}
      />

      <PurchaseOrderDetailModal
        orderId={viewingId}
        isOpen={viewingId !== null}
        onClose={() => setViewingId(null)}
        onOrderUpdated={handleOrderUpdated}
      />

      <PurchaseSuccessModal
        isOpen={Boolean(successMessage)}
        message={successMessage}
        onClose={() => setSuccessMessage("")}
      />
    </div>
  );
}

Purchasing.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
