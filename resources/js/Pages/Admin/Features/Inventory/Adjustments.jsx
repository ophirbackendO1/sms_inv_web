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
import { getStockAdjustments } from "./api/inventory-api";
import { CatalogHeaderCard } from "./components/catalog-header-card";
import InventoryShell from "./components/inventory-shell";
import InventoryStatusBadge from "./components/inventory-status-badge";
import PurchaseDateInput from "./components/purchase-date-input";
import PurchaseSuccessModal from "./components/purchase-success-modal";
import StockAdjustmentDetailModal from "./components/stock-adjustment-detail-modal";
import StockAdjustmentFormModal from "./components/stock-adjustment-form-modal";
import useInventoryList from "./hooks/use-inventory-list";
import { ADJUSTMENT_REASONS } from "./libs/constants";
import { downloadCsv, formatDashDate } from "./libs/utils";

export default function Adjustments() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [adjustments, setAdjustments] = useState([]);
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
    fetcher: getStockAdjustments,
    initialFilters: { reason: "all", date: "" },
  });

  const pageCount = Math.max(1, Math.ceil(adjustments.length / pageSize));
  const visibleAdjustments = useMemo(
    () => adjustments.slice((page - 1) * pageSize, page * pageSize),
    [adjustments, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [search, filters.reason, filters.date]);

  useEffect(() => {
    if (data) {
      setAdjustments(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Stock Adjustments" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs, data]);

  const handleDownloadCsv = () => {
    if (adjustments.length === 0) {
      toast.info("No stock adjustments to download.");
      return;
    }

    const headers = [
      "Adjustment Number",
      "Adjustment Date",
      "Reason",
      "Status",
      "Total Items",
      "Notes",
    ];
    const rows = adjustments.map((adj) => [
      adj.adjustment_number,
      formatDashDate(adj.adjustment_date),
      adj.reason_label,
      adj.status,
      adj.item_count,
      adj.notes || "",
    ]);

    downloadCsv(`stock-adjustments-${filters.date || "all"}.csv`, headers, rows);
    toast.success("Stock adjustments downloaded.");
  };

  const handleAdjustmentCreated = async () => {
    await fetchData();
    setSuccessMessage("Stock adjustment created successfully!");
  };

  return (
    <div className="space-y-4">
      <CatalogHeaderCard
        title="Stock Adjustments"
        description="Manage physical inventory adjustments, discrepancies, and ledger synchronizations."
        actionLabel="New Adjustment"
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Search" htmlFor="adj-filter-search">
            <Input
              id="adj-filter-search"
              leftIcon={BiSearch}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search adjustment number or notes"
            />
          </Field>

          <Field label="Reason" htmlFor="adj-filter-reason">
            <Select
              id="adj-filter-reason"
              aria-label="Filter stock adjustments by reason"
              value={filters.reason}
              onChange={(e) => setFilter("reason", e.target.value)}
            >
              <SelectOption value="all">All Reasons</SelectOption>
              {ADJUSTMENT_REASONS.map((item) => (
                <SelectOption key={item.value} value={item.value}>
                  {item.label}
                </SelectOption>
              ))}
            </Select>
          </Field>

          <Field label="Reference Date" htmlFor="adj-filter-date">
            <PurchaseDateInput
              id="adj-filter-date"
              ariaLabel="Filter stock adjustments by reference date"
              value={filters.date}
              onChange={(val) => setFilter("date", val)}
              placeholder="All dates"
              clearable
            />
          </Field>
        </div>

        {loading ? (
          <TableSkeleton columns={6} />
        ) : (
          <>
            <Table>
              <TableHeader className="bg-primary/10">
                <TableRowHeader>
                  <TableHead className="text-primary">
                    Adjustment Number
                  </TableHead>
                  <TableHead className="text-primary">
                    Adjustment Date
                  </TableHead>
                  <TableHead className="text-primary">Reason</TableHead>
                  <TableHead className="text-primary">Status</TableHead>
                  <TableHead className="text-right text-primary">
                    Total Items
                  </TableHead>
                  <TableHead className="text-center text-primary">
                    Actions
                  </TableHead>
                </TableRowHeader>
              </TableHeader>

              <TableBody>
                {visibleAdjustments.length > 0 ? (
                  visibleAdjustments.map((adjustment) => (
                    <TableRow key={adjustment.id}>
                      <TableCell className="text-sm font-bold text-foreground">
                        {adjustment.adjustment_number}
                      </TableCell>

                      <TableCell className="text-sm text-foreground/85 tabular-nums">
                        {formatDashDate(adjustment.adjustment_date)}
                      </TableCell>

                      <TableCell className="text-sm text-foreground">
                        {adjustment.reason_label}
                      </TableCell>

                      <TableCell>
                        <InventoryStatusBadge
                          status={adjustment.status}
                          size="sm"
                          rounded="full"
                        />
                      </TableCell>

                      <TableCell className="text-right text-sm font-semibold text-foreground tabular-nums">
                        {adjustment.item_count}{" "}
                        {adjustment.item_count === 1 ? "Item" : "Items"}
                      </TableCell>

                      <TableCell>
                        <TableActionButtonGroup>
                          <TableActionButton
                            icon={BiShow}
                            aria-label={`View ${adjustment.adjustment_number}`}
                            onClick={() => setViewingId(adjustment.id)}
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
                      No stock adjustments found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {adjustments.length > 0 && (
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

      <StockAdjustmentFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={handleAdjustmentCreated}
      />

      <StockAdjustmentDetailModal
        adjustmentId={viewingId}
        isOpen={viewingId !== null}
        onClose={() => setViewingId(null)}
      />

      <PurchaseSuccessModal
        isOpen={Boolean(successMessage)}
        message={successMessage}
        onClose={() => setSuccessMessage("")}
      />
    </div>
  );
}

Adjustments.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
