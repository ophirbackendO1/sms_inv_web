import {
  BiDotsVerticalRounded,
  BiPencil,
  BiPrinter,
  BiTrash,
} from "react-icons/bi";
import { LuEye } from "react-icons/lu";
import { BsArrowRight } from "react-icons/bs";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from "../../../Components/Ui/Table";

import { TableSkeleton } from "../../../Components/Ui/TableSkeleton";
import DropdownMenu, {
  DropdownMenuItem,
} from "../../../Components/Ui/DropdownMenu";

import { formatDate } from "../../../lib/utils";
import { packageName, schoolName } from "../libs/utils";

import ContractStatusBadge from "./contract-status-badge";

function ContractActions({ contract, onView, onEdit, onDelete, onPrint }) {
  return (
    <DropdownMenu
      align="right"
      trigger={
        <button
          type="button"
          aria-label={`Actions for contract #${contract.id}`}
          aria-haspopup="menu"
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BiDotsVerticalRounded size={20} aria-hidden="true" />
        </button>
      }
    >
      <DropdownMenuItem
        onClick={() => onView(contract.id)}
        role="menuitem"
      >
        <LuEye size={16} aria-hidden="true" />
        View Contract
      </DropdownMenuItem>

      <MenuSeparator />

      <DropdownMenuItem
        onClick={() => onEdit(contract.id)}
        role="menuitem"
      >
        <BiPencil size={16} aria-hidden="true" />
        Edit Contract
      </DropdownMenuItem>

      <MenuSeparator />

      <DropdownMenuItem
        onClick={() => onPrint(contract.id)}
        role="menuitem"
      >
        <BiPrinter size={16} aria-hidden="true" />
        Print Contract
      </DropdownMenuItem>

      <MenuSeparator />

      <DropdownMenuItem
        onClick={() => onDelete(contract)}
        variant="destructive"
        role="menuitem"
      >
        <BiTrash size={16} aria-hidden="true" />
        Delete Contract
      </DropdownMenuItem>
    </DropdownMenu>
  );
}

function MenuSeparator() {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className="my-1 border-t border-border"
    />
  );
}

function ContractDuration({ startDate, endDate }) {
  return (
    <div className="flex items-center gap-4 py-2 text-sm">
      <span>{formatDate(startDate)}</span>
      <BsArrowRight />
      <span>{formatDate(endDate)}</span>
    </div>
  );
}

function ContractRow({
  contract,
  index,
  onView,
  onEdit,
  onDelete,
  onPrint,
}) {
  return (
    <TableRow>
      <TableCell className="text-center text-muted-foreground">
        {index + 1}
      </TableCell>

      <TableCell className="font-medium">
        {schoolName(contract.school_id)}
      </TableCell>

      <TableCell>
        {packageName(contract.package_id)}
      </TableCell>

      <TableCell>
        <ContractDuration
          startDate={contract.start_date}
          endDate={contract.end_date}
        />
      </TableCell>

      <TableCell className="text-right">
        {Number(contract.number_of_student).toLocaleString()}
      </TableCell>

      <TableCell>
        <ContractStatusBadge status={contract.status} />
      </TableCell>

      <TableCell className="text-center">
        <ContractActions
          contract={contract}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onPrint={onPrint}
        />
      </TableCell>
    </TableRow>
  );
}

function EmptyTableRow() {
  return (
    <TableRow>
      <TableCell
        colSpan={7}
        className="h-20 text-center font-semibold text-muted-foreground"
      >
        No contracts found.
      </TableCell>
    </TableRow>
  );
}

export default function DataTable({
  data,
  loading,
  onView,
  onEdit,
  onDelete,
  onPrint,
}) {
  if (loading) {
    return <TableSkeleton columns={7} />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRowHeader>
          <TableHead className="w-[70px] text-center">No</TableHead>
          <TableHead>School</TableHead>
          <TableHead>Package</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead className="text-right">Students</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-center">Actions</TableHead>
        </TableRowHeader>
      </TableHeader>

      <TableBody>
        {data.length > 0 ? (
          data.map((contract, index) => (
            <ContractRow
              key={contract.id}
              contract={contract}
              index={index}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onPrint={onPrint}
            />
          ))
        ) : (
          <EmptyTableRow />
        )}
      </TableBody>
    </Table>
  );
}