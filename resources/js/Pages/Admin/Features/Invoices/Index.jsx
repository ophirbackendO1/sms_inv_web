import { BiCreditCard, BiSearch } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import { useEffect } from "react";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import Input from "../../Components/Ui/Input";
import InvoiceTable from "./components/invoice-table";
import useInvoiceList from "./hooks/use-invoice-list";
import Select, { SelectOption } from "../../Components/Ui/Select";

export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs()

  const {
    invoices,
    loading,
    filteredStatus,
    search,
    setSearch,
    setFilteredStatus,
    handleViewInvoice,
    handleDeleteInvoice,
    handlePrintInvoice,
  } = useInvoiceList()

  /**
   * Page Breadcrumbs Setup
   */
  useEffect(() => {
    setBreadcrumbs([
      { label: "Invoices" }
    ])

    return () => setBreadcrumbs([])
  }, [setBreadcrumbs])

  return (
    <>
      <PageHeader
        title="Invoices"
        description="View your invoices list here."
        icon={BiCreditCard}
      />

      <div className="mt-6">
        {/* Table action bar */}
        <div className="flex items-center justify-between gap-4 mb-4">
          {/* Filter search input */}
          <div className="flex items-center gap-3 w-full max-w-md">
            <div className="w-full max-w-sm">
            <Input leftIcon={BiSearch} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoices by school..." />
            </div>

            <div>
              <Select onChange={(e) => {
                setFilteredStatus(e.target.value)
              }} value={filteredStatus}>
                <SelectOption value="all">All</SelectOption>
                <SelectOption value="paid">Paid</SelectOption>
                <SelectOption value="unpaid">Unpaid</SelectOption>
                <SelectOption value="partially_paid">Partially Paid</SelectOption>
                <SelectOption value="overdue">Overdue</SelectOption>
              </Select>
            </div>
          </div>

        </div>

        {/* DATA TABLE */}
        <InvoiceTable
          invoices={invoices}
          loading={loading}
          onView={handleViewInvoice}
          onPrint={handlePrintInvoice}
          onDelete={handleDeleteInvoice}
        />
      </div>

    </>
  )
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>
