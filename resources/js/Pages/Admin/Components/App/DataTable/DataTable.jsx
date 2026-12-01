import { useTable } from "@tanstack/react-table";
import { features } from "./DataTableFeatures";
import Input from "../../Ui/Input";
import { useState } from "react";
import Pagination from "./Pagination";

export default function DataTable({
  columns,
  data,
  children,
  searchKey = "",
  filterPlaeholder = "Filter",
  handleDelete,
  handleEdit,
}) {
  const [columnFilters, setColumnFilters] = useState([]);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const table = useTable({
    key: "admin-data-table",
    debugTable: true,
    features,
    columns,
    data,
    meta: {
      onDelete: handleDelete,
      onEdit: handleEdit,
    },
    state: {
      pagination,
      columnFilters,
    },
    onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
  });

  const currentPage = table.state.pagination.pageIndex + 1;
  const pageCount = table.getPageCount();

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="max-w-sm flex-1">
          <Input
            placeholder={filterPlaeholder}
            value={table.getColumn(searchKey)?.getFilterValue() ?? ""}
            onChange={(e) =>
              table.getColumn(searchKey)?.setFilterValue(e.target.value)
            }
            className="max-w-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          {children}
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="h-[46px] px-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-border/70 transition-colors hover:bg-muted/30 last:border-0"
                >
                  {row.getAllCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="h-[46px] px-4 text-base text-card-foreground"
                    >
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-[46px] px-4 text-center text-base font-semibold text-muted-foreground"
                >
                  No result.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <Pagination table={table} />
      </div>
    </>
  );
}
