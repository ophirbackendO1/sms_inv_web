import { useEffect, useMemo, useState } from "react";
import { BiDownload } from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
import Field from "../../Components/Ui/Field";
import Select, { SelectOption } from "../../Components/Ui/Select";
import {
  Table,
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
import { getPurchaseReport, getSuppliers } from "./api/inventory-api";
import InventoryPagination from "./components/inventory-pagination";
import InventoryShell from "./components/inventory-shell";
import PurchaseProductThumb from "./components/purchase-product-thumb";
import useInventoryReport from "./hooks/use-inventory-report";
import {
  DEFAULT_REPORT_MONTH_NUMBER,
  DEFAULT_REPORT_YEAR,
  REPORT_MONTH_OPTIONS,
} from "./libs/constants";
import {
  downloadCsv,
  formatCurrency,
  formatNumber,
  formatShortDate,
} from "./libs/utils";

export default function PurchaseReport() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [suppliers, setSuppliers] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, loading, filters, setFilter } = useInventoryReport({
    fetcher: getPurchaseReport,
    errorMessage: "Failed to load purchase report.",
    initialFilters: {
      supplierId: "all",
      month: DEFAULT_REPORT_MONTH_NUMBER,
      year: DEFAULT_REPORT_YEAR,
    },
  });

  const rows = data?.rows ?? [];
  const totalAmount = data?.total_amount ?? 0;
  const years = data?.years ?? [DEFAULT_REPORT_YEAR];

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = useMemo(
    () => rows.slice((page - 1) * pageSize, page * pageSize),
    [rows, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [filters.supplierId, filters.month, filters.year]);

  useEffect(() => {
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Purchase Report" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);

  useEffect(() => {
    getSuppliers().then(setSuppliers).catch(() => {});
  }, []);

  const handleDownloadCsv = () => {
    if (rows.length === 0) {
      toast.info("No purchase records to download.");
      return;
    }

    const headers = [
      "No.",
      "Date",
      "Supplier Name",
      "SKU",
      "Product Name",
      "UoM",
      "Quantity",
      "Stock in Hand",
      "Sub Total (MMK)",
    ];

    const csvRows = rows.map((row, idx) => [
      idx + 1,
      formatShortDate(row.order_date),
      row.supplier_name,
      row.sku,
      row.product_name,
      row.unit_name,
      row.quantity,
      row.stock_in_hand,
      row.subtotal,
    ]);

    downloadCsv(
      `purchase-report-${filters.year}-${filters.month}.csv`,
      headers,
      csvRows
    );
    toast.success("Purchase report downloaded.");
  };

  return (
    <Card className="space-y-5 p-5">
      <div className="flex flex-col gap-4 border-b border-border/70 pb-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-foreground">
              Purchase Reports
            </h2>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/30 px-3 py-1 text-xs shadow-xs sm:text-sm">
              <span className="text-muted-foreground">Total Amount :</span>
              <span className="font-bold text-foreground tabular-nums">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Track received purchase orders, quantities, base units, and subtotals.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-48">
            <Select
              aria-label="Filter purchase report by supplier"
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
          </div>

          <div className="w-36">
            <Field label="Month" htmlFor="purchase-report-month">
              <Select
                id="purchase-report-month"
                aria-label="Filter purchase report by month"
                value={filters.month}
                onChange={(e) => setFilter("month", e.target.value)}
              >
                <SelectOption value="all">All Months</SelectOption>
                {REPORT_MONTH_OPTIONS.map((item) => (
                  <SelectOption key={item.value} value={item.value}>
                    {item.label}
                  </SelectOption>
                ))}
              </Select>
            </Field>
          </div>

          <div className="w-28">
            <Field label="Year" htmlFor="purchase-report-year">
              <Select
                id="purchase-report-year"
                aria-label="Filter purchase report by year"
                value={filters.year}
                onChange={(e) => setFilter("year", e.target.value)}
              >
                <SelectOption value="all">All Years</SelectOption>
                {years.map((year) => (
                  <SelectOption key={year} value={year}>
                    {year}
                  </SelectOption>
                ))}
              </Select>
            </Field>
          </div>

          <Button
            type="button"
            variant="outline"
            icon={BiDownload}
            onClick={handleDownloadCsv}
          >
            Download
          </Button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton columns={9} />
      ) : (
        <>
          <Table>
            <TableHeader className="bg-primary/10">
              <TableRowHeader>
                <TableHead className="w-14 whitespace-nowrap text-primary">
                  No.
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  Date
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  Supplier Name
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  SKU
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  Product Name
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  UoM
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Quantity
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Stock in Hand
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Sub Total
                </TableHead>
              </TableRowHeader>
            </TableHeader>

            <TableBody>
              {visibleRows.length > 0 ? (
                visibleRows.map((row, index) => (
                  <TableRow key={row.row_key}>
                    <TableCell className="text-sm text-foreground/85 tabular-nums">
                      {(page - 1) * pageSize + index + 1}.
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-foreground/85 tabular-nums">
                      {formatShortDate(row.order_date)}
                    </TableCell>

                    <TableCell className="text-sm text-foreground">
                      {row.supplier_name}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-foreground/85 tabular-nums">
                      {row.sku}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <PurchaseProductThumb
                          image={row.product_image}
                          name={row.product_name}
                          sizeClass="size-8"
                          iconSize={16}
                        />
                        <span className="text-sm font-semibold text-foreground">
                          {row.product_name}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-foreground/85">
                      {row.unit_name}
                    </TableCell>

                    <TableCell className="text-right text-sm font-semibold text-foreground tabular-nums">
                      {row.quantity}
                    </TableCell>

                    <TableCell className="text-right text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {row.stock_in_hand}
                    </TableCell>

                    <TableCell className="text-right text-sm font-bold text-foreground tabular-nums">
                      {formatNumber(row.subtotal)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="h-24 text-center text-sm font-semibold text-muted-foreground"
                  >
                    No received purchase orders found for the selected filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {rows.length > 0 && (
            <InventoryPagination
              page={page}
              pageCount={pageCount}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          )}
        </>
      )}
    </Card>
  );
}

PurchaseReport.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
