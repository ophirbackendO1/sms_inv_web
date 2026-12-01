import { BiChevronsLeft, BiChevronsRight } from "react-icons/bi";
import Button from "../../Ui/Button";
import Select, { SelectOption } from "../../Ui/Select";

export default function Pagination({ table }) {

  const currentPage = table?.state.pagination.pageIndex;
  const pagination = table?.state.pagination;
  const pageCount = table?.getPageCount();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border p-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          Page {currentPage} of {pageCount || 1}
        </span>

        <div className="w-20">
          <Select value={pagination.pageSize} onChange={(e) => table.setPageSize(Number(e.target.value))}>
            {[5, 10, 20, 30, 40, 50].map((pageSize) => (
              <SelectOption key={pageSize} value={pageSize}>{pageSize}</SelectOption>
            ))}
          </Select>
        </div>

        <span>Rows / page</span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          onClick={() => table.firstPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <BiChevronsLeft />
        </Button>

        <div className="flex items-center gap-1">
          {Array.from({ length: pageCount }, (_, index) => (
            <Button
              key={index}
              variant={currentPage === index ? '' : 'outline'}
              onClick={() => table.setPageIndex(index)}>
              {index + 1}
            </Button>
          ))}
        </div>

        <Button
          onClick={() => table.lastPage()}
          disabled={!table.getCanNextPage()}
        >
          <BiChevronsRight />
        </Button>
      </div>
    </div>
  )
}