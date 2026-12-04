import { BiChevronsLeft, BiChevronsRight } from "react-icons/bi";
import Button from "../../../Components/Ui/Button";
import Select, { SelectOption } from "../../../Components/Ui/Select";

/**
 * Shared pagination footer bar for inventory list and report tables.
 */
export default function InventoryPagination({
  page,
  pageCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  return (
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
              onPageSizeChange(Number(e.target.value));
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
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <BiChevronsLeft />
        </Button>
        <Button
          variant="outline"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        >
          <BiChevronsRight />
        </Button>
      </div>
    </div>
  );
}
