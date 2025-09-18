"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  ColumnDef,
} from "@tanstack/react-table";
import { useMemo } from "react";

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  pageSize?: number;
  showPagination?: boolean;
  showDataCount?: boolean;
  maxDataToShow?: number;
  emptyMessage?: string;
  setCurrentPage?: (page: number) => void;
  isLoading?: boolean;
}

export function DataTable<TData>({
  columns,
  data,
  pageSize = 10,
  showPagination = true,
  showDataCount = true,
  maxDataToShow,
  emptyMessage = "Tidak ada data",
  setCurrentPage,
  isLoading = false
}: DataTableProps<TData>) {

  // Memoize processed data untuk performa yang lebih baik
  const processedData = useMemo(() => {
    if (maxDataToShow && data.length > maxDataToShow) {
      return data.slice(0, maxDataToShow);
    }
    return data;
  }, [data, maxDataToShow]);

  // Memoize table configuration
  const table = useReactTable({
    data: processedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize,
        pageIndex: 0,
      },
    },
  });

  // Memoize pagination info
  const paginationInfo = useMemo(() => {
    const { pageIndex } = table.getState().pagination;
    const pageCount = table.getPageCount();
    const totalRows = processedData.length;
    const originalDataCount = data.length;
    const startRow = pageIndex * pageSize + 1;
    const endRow = Math.min((pageIndex + 1) * pageSize, totalRows);

    return {
      pageIndex,
      pageCount,
      totalRows,
      originalDataCount,
      startRow,
      endRow,
      isLimited: maxDataToShow && originalDataCount > maxDataToShow
    };
  }, [table.getState().pagination.pageIndex, processedData.length, data.length, pageSize, maxDataToShow]);

  const canGoPrevious = table.getCanPreviousPage();
  const canGoNext = table.getCanNextPage();

  return (
    <div className="w-full">
      {/* Data count info */}
      {showDataCount && (
        <div className="mb-4 text-sm text-gray-600">
          {paginationInfo.isLimited ? (
            <div className="flex flex-col gap-1">
              <span>
                Menampilkan {paginationInfo.totalRows} dari {paginationInfo.originalDataCount} total data
              </span>
              <span className="text-amber-600">
                ⚠️ Data dibatasi hingga {maxDataToShow} baris untuk performa optimal
              </span>
            </div>
          ) : (
            <span>Total data: {paginationInfo.totalRows}</span>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          {isLoading && (
            <tbody>
              <tr>
                <td colSpan={columns.length} className="px-6 py-4 text-center text-sm text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Loading...</span>
                  </div>
                </td>
              </tr>
            </tbody>
          )}

          {!isLoading && (
            <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row, index) => (
                  <tr
                    key={row.id}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m6-6v10" />
                      </svg>
                      {emptyMessage}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          )}
        </table>
      </div>

      {/* Pagination */}
      {showPagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-4">
          {/* Pagination controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                table.setPageIndex(0);
                setCurrentPage?.(1);
              }}
              disabled={!canGoPrevious}
              className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Halaman pertama"
            >
              ««
            </button>
            <button
              onClick={() => {
                table.previousPage();
                setCurrentPage?.(paginationInfo.pageIndex);
              }}
              disabled={!canGoPrevious}
              className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Halaman sebelumnya"
            >
              « Prev
            </button>

            {/* Page numbers */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, paginationInfo.pageCount) }, (_, i) => {
                let pageNum;
                if (paginationInfo.pageCount <= 5) {
                  pageNum = i;
                } else {
                  const start = Math.max(0, paginationInfo.pageIndex - 2);
                  const end = Math.min(paginationInfo.pageCount - 1, start + 4);
                  pageNum = start + i;
                  if (pageNum > end) return null;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => {
                      table.setPageIndex(pageNum);
                      setCurrentPage?.(pageNum + 1);
                    }}
                    className={`px-3 py-2 text-sm border rounded-md transition-colors ${pageNum === paginationInfo.pageIndex
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    {pageNum + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                table.nextPage();
                setCurrentPage?.(paginationInfo.pageIndex + 2);
              }}
              disabled={!canGoNext}
              className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Halaman berikutnya"
            >
              Next »
            </button>
            <button
              onClick={() => {
                table.setPageIndex(paginationInfo.pageCount - 1);
                setCurrentPage?.(paginationInfo.pageCount);
              }}
              disabled={!canGoNext}
              className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Halaman terakhir"
            >
              »»
            </button>
          </div>

          {/* Page info */}
          <div className="text-sm text-gray-600 flex flex-col sm:flex-row sm:items-center gap-2">
            <span>
              Menampilkan {paginationInfo.startRow}-{paginationInfo.endRow} dari {paginationInfo.totalRows}
            </span>
            <span className="hidden sm:inline">•</span>
            <span>
              Halaman {paginationInfo.pageIndex + 1} dari {paginationInfo.pageCount}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}