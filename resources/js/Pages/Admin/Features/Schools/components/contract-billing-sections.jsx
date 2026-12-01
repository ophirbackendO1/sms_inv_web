import { useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import Badge from "../../../Components/Ui/Badge";
import Button from "../../../Components/Ui/Button";
import Card from "../../../Components/Ui/Card";
import Select, { SelectOption } from "../../../Components/Ui/Select";
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table";
import { formatCurrency, formatDate } from "../../../lib/utils";
import { billingHistories } from "../../../Database/billing_histories";
import { contracts } from "../../../Database/contracts";
import { packageName } from "../../Contracts/libs/utils";
import Field from "../../../Components/Ui/Field";
import { LuEye } from "react-icons/lu";
import { BiPrinter } from "react-icons/bi";
import InvoiceFormModal from "../../Invoices/components/invoice-form-modal";

const latestBySignedDate = (items) => [...items].sort((a, b) =>
  String(b.signed_date ?? b.start_date).localeCompare(String(a.signed_date ?? a.start_date)) || Number(b.id) - Number(a.id)
)[0];

function ContractSection({ schoolId, schoolName }) {
  const schoolContracts = useMemo(() => contracts
    .filter((item) => Number(item.school_id) === Number(schoolId))
    .sort((a, b) => String(b.signed_date ?? b.start_date).localeCompare(String(a.signed_date ?? a.start_date))), [schoolId]);
  const latestId = latestBySignedDate(schoolContracts)?.id;

  return (
    <div>
      <div className="ps-2">
        <h2 className="text-lg font-semibold text-primary">Contracts</h2>
        <p className="text-sm text-muted-foreground">{`Contracts and billing terms for ${schoolName}.`}</p>
      </div>
      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHeader><TableRowHeader>
            <TableHead>Contract</TableHead><TableHead>Package</TableHead><TableHead>Duration</TableHead>
            <TableHead className="text-right">Students</TableHead><TableHead>Signed Date</TableHead><TableHead>Status</TableHead><TableHead className="text-center">Actions</TableHead>
          </TableRowHeader></TableHeader>
          <TableBody>
            {schoolContracts.length ? schoolContracts.map((contract) => (
              <TableRow key={contract.id}>
                <TableCell className="font-medium">#{contract.id}{contract.id === latestId && <Badge size="sm" variant="primary" rounded="full" className="ml-2">Latest</Badge>}</TableCell>
                <TableCell>{packageName(contract.package_id)}</TableCell>
                <TableCell>{formatDate(contract.start_date)} – {formatDate(contract.end_date)}</TableCell>
                <TableCell className="text-right">{Number(contract.number_of_student).toLocaleString("en-US")}</TableCell>
                <TableCell>{formatDate(contract.signed_date ?? contract.start_date)}</TableCell>
                <TableCell className="capitalize">{contract.status}</TableCell>
                <TableCell>
                  <TableActionButtonGroup>
                    <TableActionButton icon={LuEye} onClick={() => router.visit(`/admin/contracts/${contract.id}`)} />
                    <TableActionButton icon={BiPrinter} onClick={() => router.visit(route("admin.contracts.print", contract.id))} />
                  </TableActionButtonGroup>
                </TableCell>
              </TableRow>
            )) : <TableRow><TableCell colSpan={7} className="h-20 text-center font-semibold text-muted-foreground">No contracts found.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function BillingSection({ schoolId }) {
  const schoolContracts = useMemo(() => contracts.filter((item) => Number(item.school_id) === Number(schoolId)), [schoolId]);
  const latest = latestBySignedDate(schoolContracts);
  const [contractId, setContractId] = useState(latest ? String(latest.id) : "");
  const [rows, setRows] = useState(() => billingHistories.filter((item) => Number(item.contract_id) === Number(latest?.id)));
  const [selectedIds, setSelectedIds] = useState([]);
  const [formRecords, setFormRecords] = useState(null);
  const selectedRecords = rows.filter((record) => selectedIds.includes(Number(record.id)) && !record.invoice_id && record.status === "invoice_not_generated");
  const selectedTotal = selectedRecords.reduce((sum, record) => sum + Number(record.amount), 0);

  const changeContract = (event) => {
    const value = event.target.value;
    setContractId(value);
    setRows(billingHistories.filter((item) => Number(item.contract_id) === Number(value)));
    setSelectedIds([]);
  };

  const toggleRecord = (record) => setSelectedIds((current) => current.includes(Number(record.id))
    ? current.filter((id) => id !== Number(record.id))
    : [...current, Number(record.id)]);

  const finishInvoice = (id) => {
    setRows(billingHistories.filter((item) => Number(item.contract_id) === Number(contractId)));
    router.visit(route("admin.invoices.view", id));
  };

  return (
    <div title="Billing History" description="Invoices and payment status for each contract billing period.">
      <InvoiceFormModal open={Boolean(formRecords)} onClose={() => setFormRecords(null)} mode="create" billingHistories={formRecords ?? []} contract={schoolContracts.find((item) => Number(item.id) === Number(formRecords?.[0]?.contract_id))} onSaved={finishInvoice} />
      <div className="flex items-center justify-between gap-4">
        <div className="ps-2">
          <h2 className="text-lg font-semibold text-primary">Billing History</h2>
          <p className="text-sm text-muted-foreground">Invoices and payment status for each contract billing period.</p>
        </div>

        <div className="mt-4 max-w-sm">
          <Select id="billing-contract" value={contractId} onChange={changeContract} placeholder="Select contract">
            {schoolContracts.map((contract) => <SelectOption key={contract.id} value={String(contract.id)}>Contract #{contract.id} · {formatDate(contract.start_date)} – {formatDate(contract.end_date)}</SelectOption>)}
          </Select>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-lg border bg-card px-4 py-3">
        <p className="text-sm text-muted-foreground">{selectedRecords.length} billing month{selectedRecords.length === 1 ? "" : "s"} selected · {formatCurrency(selectedTotal)} MMK</p>
        <Button disabled={!selectedRecords.length} onClick={() => setFormRecords(selectedRecords)}>
          Generate Invoice{selectedRecords.length > 1 ? " (Consolidated)" : ""}
        </Button>
      </div>
      <div className="mt-5 overflow-x-auto">
        <Table>
          <TableHeader><TableRowHeader><TableHead className="w-12">Select</TableHead><TableHead>Month</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="text-center">Status</TableHead><TableHead className="text-center">Action</TableHead></TableRowHeader></TableHeader>
          <TableBody>
            {rows.length ? rows.map((record) => (
              <TableRow key={record.id}>
                <TableCell>
                  <input
                    type="checkbox"
                    aria-label={`Select ${record.month} billing period`}
                    checked={selectedIds.includes(Number(record.id))}
                    disabled={Boolean(record.invoice_id) || record.status !== "invoice_not_generated"}
                    onChange={() => toggleRecord(record)}
                    className="size-4 accent-primary disabled:cursor-not-allowed"
                  />
                </TableCell>
                <TableCell className="font-medium">{record.month}</TableCell>
                <TableCell className="text-right">{formatCurrency(record.amount)} MMK</TableCell>
                <TableCell className="text-center"><Badge size="sm" rounded="full" variant={record.status === "paid" ? "success" : record.status === "partially_paid" ? "info" : record.status === "unpaid" ? "warning" : "secondary"}>{record.status.replaceAll("_", " ")}</Badge></TableCell>
                <TableCell className="text-center">
                  {record.invoice_id ? <Button variant="link" className="h-8 px-3" onClick={() => router.visit(route("admin.invoices.view", record.invoice_id))}>View Invoice</Button> : <span className="text-xs text-muted-foreground">Select to include</span>}
                </TableCell>
              </TableRow>
            )) : <TableRow><TableCell colSpan={5} className="h-20 text-center font-semibold text-muted-foreground">No billing history found for this contract.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function ContractBillingSections({ schoolId, schoolName }) {
  return <><ContractSection schoolId={schoolId} schoolName={schoolName} /><BillingSection schoolId={schoolId} /></>;
}
