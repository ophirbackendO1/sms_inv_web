import { createFilteredRowModel, createPaginatedRowModel, filterFn_includesString, tableFeatures } from "@tanstack/react-table";
import {
  columnFilteringFeature,
  rowPaginationFeature,
} from "@tanstack/react-table";

export const features = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  }
})