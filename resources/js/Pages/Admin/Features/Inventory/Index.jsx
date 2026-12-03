import { useEffect, useRef, useState } from "react";
import {
  BiCalendar,
  BiCube,
  BiDollar,
  BiHistory,
  BiTrendingUp,
} from "react-icons/bi";
import { LuTriangleAlert } from "react-icons/lu";
import Badge from "../../Components/Ui/Badge";
import Card from "../../Components/Ui/Card";
import Select, { SelectOption } from "../../Components/Ui/Select";
import Skeleton from "../../Components/Ui/Skeleton";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import AdminLayout from "../../Layouts/AdminLayout";
import DashboardStatCard from "./components/dashboard-stat-card";
import InventoryShell from "./components/inventory-shell";
import InventoryStatusBadge from "./components/inventory-status-badge";
import useInventoryDashboard from "./hooks/use-inventory-dashboard";
import { formatCurrency, formatSpacedDate } from "./libs/utils";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const dateInputRef = useRef(null);
  const [dashboard, setDashboard] = useState(null);
  const {
    data,
    date,
    categoryId,
    loading,
    fetchDashboard,
  } = useInventoryDashboard();

  useEffect(() => {
    if (data) {
      setDashboard(data);
    }
    setBreadcrumbs([
      { label: "Inventory", href: "/admin/inventory" },
      { label: "Dashboard" },
    ]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs,data]);

  const summary = dashboard?.summary ?? {
    todaysSale: 0,
    monthlyRevenue: 0,
    inventoryValue: 0,
    totalItems: 0,
    lowStockCount: 0,
  };

  const categories = dashboard?.categories ?? [];
  const lowStockItems = dashboard?.lowStockItems ?? [];
  const recentTransactions = dashboard?.recentTransactions ?? [];

  const openDatePicker = () => {
    if (dateInputRef.current?.showPicker) {
      dateInputRef.current.showPicker();
    } else {
      dateInputRef.current?.focus();
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">Store Overview</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Real-time analytics for sales, revenue, inventory stocks, and operations.
            </p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={openDatePicker}
              className="inline-flex items-center gap-2.5 rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
            >
              <BiCalendar size={16} />
              <span className="tabular-nums">{formatSpacedDate(date)}</span>
              <BiCalendar size={15} className="opacity-70" />
            </button>
            <input
              ref={dateInputRef}
              type="date"
              aria-label="Filter store overview by date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-3">
          {loading && !dashboard ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="mt-4 ml-auto h-6 w-32" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <DashboardStatCard
                label="TODAY'S SALE"
                value={formatCurrency(summary.todaysSale)}
                icon={BiDollar}
                accentClass="border-l-blue-500"
                iconBoxClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
              />
              <DashboardStatCard
                label="MONTHLY REVENUE"
                value={formatCurrency(summary.monthlyRevenue)}
                subtext="Generated this month"
                icon={BiTrendingUp}
                accentClass="border-l-purple-500"
                iconBoxClass="bg-purple-500/10 text-purple-600 dark:text-purple-400"
              />
              <DashboardStatCard
                label="INVENTORY VALUE"
                value={formatCurrency(summary.inventoryValue)}
                subtext={`Across ${summary.totalItems} items`}
                icon={BiCube}
                accentClass="border-l-amber-500"
                iconBoxClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
              />
              <DashboardStatCard
                label="LOW STOCK ALERTS"
                value={`${summary.lowStockCount} Items`}
                icon={LuTriangleAlert}
                accentClass="border-l-rose-500"
                iconBoxClass="bg-rose-500/10 text-rose-600 dark:text-rose-400"
                valueClass="text-rose-600 dark:text-rose-400"
              />
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <LuTriangleAlert size={17} />
              </span>
              <h3 className="text-base font-bold text-foreground">
                Low Stock Items ({lowStockItems.length})
              </h3>
            </div>

            <div className="w-44">
              <Select
                aria-label="Filter low stock items by category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <SelectOption value="all">All Category</SelectOption>
                {categories.map((cat) => (
                  <SelectOption key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </SelectOption>
                ))}
              </Select>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {loading && !dashboard ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border p-3.5">
                  <Skeleton className="h-4 w-48" />
                </div>
              ))
            ) : lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-3.5 transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        <span className="text-primary">#</span> {item.sku}
                      </span>
                      <Badge
                        size="sm"
                        rounded="md"
                        variant={
                          String(item.category_name).toLowerCase().includes("uniform")
                            ? "info"
                            : String(item.category_name).toLowerCase().includes("textbook")
                              ? "danger"
                              : "warning"
                        }
                      >
                        {item.category_name}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm font-bold text-foreground">
                      {item.name}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      <BiCube size={13} />
                      Stock {item.stock} {item.unit}
                    </span>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Min Limit {item.min_limit}
                      {item.unit}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No low stock items in this category.
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <BiHistory size={18} />
            </span>
            <h3 className="text-base font-bold text-foreground">
              Recent Transactions (SO &amp; PO)
            </h3>
          </div>

          <div className="mt-4 space-y-3">
            {loading && !dashboard ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border p-3.5">
                  <Skeleton className="h-4 w-48" />
                </div>
              ))
            ) : recentTransactions.length > 0 ? (
              recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-3.5 transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <InventoryStatusBadge status={tx.type} size="sm" rounded="full" />
                      {tx.reference_no && (
                        <span className="text-xs text-muted-foreground">
                          {tx.reference_no}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-sm font-bold text-foreground">
                      {tx.title}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {formatCurrency(tx.amount)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {tx.date}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No recent inventory transactions.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

Index.layout = (page) => (
  <AdminLayout>
    <InventoryShell>{page}</InventoryShell>
  </AdminLayout>
);
