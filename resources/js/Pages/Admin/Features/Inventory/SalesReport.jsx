import { useEffect, useMemo, useState } from "react";
import { BiCalendar, BiDownload } from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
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
import { getCategories, getSalesReport } from "./api/inventory-api";
import InventoryPagination from "./components/inventory-pagination";
import InventoryShell from "./components/inventory-shell";
import ReportPeriodPicker from "./components/report-period-picker";
import useInventoryReport from "./hooks/use-inventory-report";
import {
  DEFAULT_DASHBOARD_DATE,
  DEFAULT_REPORT_MONTH,
  DEFAULT_REPORT_YEAR,
  SALES_REPORT_PERIODS,
} from "./libs/constants";
import {
  downloadCsv,
  formatCurrency,
  formatNumber,
  formatShortDate,
} from "./libs/utils";

export default function SalesReport() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, loading, filters, setFilter } = useInventoryReport({
    fetcher: getSalesReport,
    errorMessage: "Failed to load sales report.",
    initialFilters: {
      customer: "all",
      categoryId: "all",
      period: "daily",
      date: DEFAULT_DASHBOARD_DATE,
      month: DEFAULT_REPORT_MONTH,
      year: DEFAULT_REPORT_YEAR,
    },
  });

  const rows = data?.rows ?? [];
  const totalSaleAmount = data?.total_sale_amount ?? 0;
  const customers = data?.customers ?? [];

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = useMemo(
    () => rows.slice((page - 1) * pageSize, page * pageSize),
    [rows, page, pageSize]
  );

  useEffect(() => {
    setPage(1);
  }, [
    filters.customer,
    filters.categoryId,
    filters.period,
    filters.date,
    filters.month,
    filters.year,
  ]);

  useEffect(() => {
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Sales Report" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const handleDownloadCsv = () => {
    if (rows.length === 0) {
      toast.info("No sales records to download.");
      return;
    }

    const headers = [
      "No.",
      "Date",
      "Customer Name",
      "SO Number",
      "Category",
      "Product Name",
      "Sold Qty",
      "Return Qty",
      "Net Sold",
      "Price (MMK)",
      "Sale Amount (MMK)",
    ];

    const csvRows = rows.map((row, idx) => [
      idx + 1,
      formatShortDate(row.order_date),
      row.customer_name,
      row.so_number,
      row.category_name,
      row.product_name,
      row.sold_qty,
      row.return_qty,
      row.net_sold,
      row.unit_price,
      row.sale_amount,
    ]);

    const periodKey =
      filters.period === "daily"
        ? filters.date || "all"
        : filters.period === "monthly"
          ? filters.month || "all"
          : filters.year || "all";

    downloadCsv(`sales-report-${filters.period}-${periodKey}.csv`, headers, csvRows);
    toast.success("Sales report downloaded.");
  };

  return (
    <Card className="space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">Sales Reports</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage customer sales, quotations, and delivery tracking seamlessly using DataGrid list view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex h-[40px] items-center gap-1.5 rounded-lg border border-border bg-muted/30 px-3.5 text-sm shadow-xs">
            <span className="text-muted-foreground">Total Sale Amount :</span>
            <span className="font-bold text-foreground tabular-nums">
              {formatCurrency(totalSaleAmount)}
            </span>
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          aria-label="Filter sales report by customer"
          value={filters.customer}
          onChange={(e) => setFilter("customer", e.target.value)}
        >
          <SelectOption value="all">All Customers</SelectOption>
          {customers.map((customerName) => (
            <SelectOption key={customerName} value={customerName}>
              {customerName}
            </SelectOption>
          ))}
        </Select>

        <Select
          aria-label="Filter sales report by category"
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

        <Select
          aria-label="Filter sales report by period type"
          leftIcon={BiCalendar}
          value={filters.period}
          onChange={(e) => setFilter("period", e.target.value)}
        >
          {SALES_REPORT_PERIODS.map((option) => (
            <SelectOption key={option.value} value={option.value}>
              {option.label}
            </SelectOption>
          ))}
        </Select>

        <ReportPeriodPicker
          period={filters.period}
          date={filters.date}
          month={filters.month}
          year={filters.year}
          onDateChange={(val) => setFilter("date", val)}
          onMonthChange={(val) => setFilter("month", val)}
          onYearChange={(val) => setFilter("year", val)}
        />
      </div>

      {loading ? (
        <TableSkeleton columns={11} />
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
                  Customer Name
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  SO Number
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  Category
                </TableHead>
                <TableHead className="whitespace-nowrap text-primary">
                  Product Name
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Sold Qty
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Return Qty
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Net Sold
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Price
                </TableHead>
                <TableHead className="whitespace-nowrap text-right text-primary">
                  Sale Amount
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

                    <TableCell className="whitespace-nowrap text-sm font-semibold text-foreground">
                      {row.customer_name}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-foreground/85 tabular-nums">
                      {row.so_number}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-foreground/85">
                      {row.category_name}
                    </TableCell>

                    <TableCell className="text-sm text-foreground">
                      {row.product_name}
                    </TableCell>

                    <TableCell className="text-right text-sm font-semibold text-foreground tabular-nums">
                      {row.sold_qty}
                    </TableCell>

                    <TableCell className="text-right text-sm text-foreground/85 tabular-nums">
                      {row.return_qty > 0 ? row.return_qty : "-"}
                    </TableCell>

                    <TableCell className="text-right text-sm font-semibold text-foreground tabular-nums">
                      {row.net_sold}
                    </TableCell>

                    <TableCell className="text-right text-sm text-foreground/85 tabular-nums">
                      {formatNumber(row.unit_price)}
                    </TableCell>

                    <TableCell className="text-right text-sm font-bold text-foreground tabular-nums">
                      {formatNumber(row.sale_amount)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={11}
                    className="h-24 text-center text-sm font-semibold text-muted-foreground"
                  >
                    No sales records found for the selected filters.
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

SalesReport.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
