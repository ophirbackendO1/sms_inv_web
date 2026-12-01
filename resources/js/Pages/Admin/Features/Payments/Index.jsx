import { useEffect, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import { BiChevronsLeft, BiChevronsRight, BiSearch } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import Input from "../../Components/Ui/Input";
import Select, { SelectOption } from "../../Components/Ui/Select";
import Button from "../../Components/Ui/Button";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import usePaymentList from "./hooks/use-payment-list";
import DataTable from "./components/data-table";
import { PAYMENT_STATUSES } from "./api/payment-api";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs();
  const { payments, loading, search, status, setSearch, setStatus } = usePaymentList();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(payments.length / pageSize));
  const visiblePayments = useMemo(() => payments.slice((page - 1) * pageSize, page * pageSize), [payments, page, pageSize]);

  useEffect(() => {
    setBreadcrumbs([{ label: "Payments" }]);
    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);

  useEffect(() => { setPage(1); }, [search, status]);

  return <>
    <PageHeader title="Payments" description="Review recorded invoice payments and print receipts." />
    <div className="mt-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="w-full max-w-sm"><Input leftIcon={BiSearch} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search payment, invoice, or school..." /></div>
        <div className="w-44"><Select aria-label="Filter payments by status" value={status} onChange={(event) => setStatus(event.target.value)}><SelectOption value="all">All statuses</SelectOption>{PAYMENT_STATUSES.map((item) => <SelectOption key={item} value={item}>{item.replaceAll("_", " ")}</SelectOption>)}</Select></div>
      </div>
      <DataTable payments={visiblePayments} loading={loading} onView={(id) => router.visit(route("admin.payments.view", id))} onPrint={(id) => router.visit(route("admin.payments.print", id))} />
      {!loading && payments.length > 0 && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><span>Page {page} of {pageCount}</span><div className="w-24"><Select aria-label="Rows per page" value={String(pageSize)} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><SelectOption value="10">10</SelectOption><SelectOption value="20">20</SelectOption><SelectOption value="50">50</SelectOption></Select></div><span>Rows per page</span></div>
        <div className="flex gap-2"><Button variant="outline" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><BiChevronsLeft /></Button><Button variant="outline" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}><BiChevronsRight /></Button></div>
      </div>}
    </div>
  </>;
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;
