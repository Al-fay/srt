import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ArrowUp,
  ArrowDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Inbox,
  AlertCircle,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import type { DateRange } from "react-day-picker";
import { TableSkeleton } from "./skeletons/table-skeleton";

export interface DataTableApiResponse<TData> {
  data: TData[];
  total: number;
}

export interface DataTableQueryParams {
  page: number;
  limit: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, string>;
}

export interface DataTableFilterOption {
  label: string;
  value: string;
}

export interface DataTableFilter {
  key: string;
  label: string;
  options: DataTableFilterOption[];
  placeholder?: string;
}

export interface DataTableFeatures {
  search?: boolean;
  dateRangeFilter?: boolean;
  pagination?: boolean;
  rowsPerPage?: boolean;
  sorting?: boolean;
  syncUrl?: boolean;
  rowSelection?: boolean;
}

export interface DataTableRowColorOption<TData> {
  value: string;
  condition: (row: TData) => boolean;
  className: string;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  className?: string;
  refreshTrigger?: number;
  data?: TData[];

  apiUrl?: string;

  fetcher?: (
    params: DataTableQueryParams,
  ) => Promise<DataTableApiResponse<TData>>;

  extraParams?: Record<string, string | number | boolean | undefined>;

  features?: DataTableFeatures;

  filters?: DataTableFilter[];

  pageSizeOptions?: number[];
  defaultPageSize?: number;
  searchPlaceholder?: string;

  stickyColumns?: string[];
  onSelectionChange?: (rows: TData[]) => void;
  getRowId?: (row: TData, index: number) => string;

  rowColorOptions?: DataTableRowColorOption<TData>[];

  paramKeys?: {
    page?: string;
    limit?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    sortBy?: string;
    sortOrder?: string;
  };
}

const defaultParamKeys = {
  page: "page",
  limit: "limit",
  search: "search",
  dateFrom: "dateFrom",
  dateTo: "dateTo",
  sortBy: "sortBy",
  sortOrder: "sortOrder",
};

function getApiErrorMessage(json: unknown, status: number): string {
  if (
    typeof json === "object" &&
    json !== null &&
    "error" in json &&
    typeof json.error === "object" &&
    json.error !== null &&
    "message" in json.error &&
    typeof json.error.message === "string"
  ) {
    return json.error.message;
  }

  if (
    typeof json === "object" &&
    json !== null &&
    "message" in json &&
    typeof json.message === "string"
  ) {
    return json.message;
  }

  return `Gagal mengambil data (status ${status})`;
}

function readUrlParam(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return new URLSearchParams(window.location.search).get(key) ?? fallback;
}

const formatDisplayDate = (date: Date) =>
  date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

/** 1 … 4 5 6 … 20 — jumlah item relatif konstan agar layout tidak melompat */
function getPageItems(page: number, count: number): (number | string)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);

  const start = Math.max(2, Math.min(page - 1, count - 4));
  const end = Math.min(count - 1, Math.max(page + 1, 5));

  const items: (number | string)[] = [1];
  if (start > 2) items.push("ellipsis-left");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < count - 1) items.push("ellipsis-right");
  items.push(count);

  return items;
}

// Catatan Chrome 80: hindari `gap-*` pada flex, `inset-*`, `aspect-*`, dan
// varian `focus-visible:` (rule-nya dibuang di browser lama, ring fokus hilang).
const focusRing = "focus:outline-none focus:ring-2 focus:ring-ring/40";

const btnClass = `inline-flex h-9 items-center rounded-md border border-input bg-background px-3 text-sm shadow-sm transition-colors hover:bg-muted ${focusRing}`;

const pageBtnClass = `inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border px-2.5 text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`;

const pageBtnIdle =
  "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground";

export function DataTable<TData>({
  columns,
  className,
  data: staticData,
  apiUrl,
  fetcher,
  extraParams,
  features = {},
  filters = [],
  pageSizeOptions = [10, 25, 50, 100],
  defaultPageSize = 10,
  searchPlaceholder = "Cari...",
  paramKeys,
  stickyColumns,
  onSelectionChange,
  getRowId,
  refreshTrigger,
  rowColorOptions = [],
}: DataTableProps<TData>) {
  const {
    search: searchFeature = true,
    dateRangeFilter: dateRangeFeature = false,
    pagination: paginationFeature = true,
    rowsPerPage: rowsPerPageFeature = true,
    sorting: sortingFeature = true,
    rowSelection: rowSelectionFeature = false,
  } = features;

  const keys = { ...defaultParamKeys, ...paramKeys };
  const isDynamic = Boolean(apiUrl || fetcher);
  const syncUrlFeature = features.syncUrl ?? isDynamic;
  const [data, setData] = useState<TData[]>(staticData ?? []);
  const [total, setTotal] = useState<number>(staticData?.length ?? 0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const didMount = useRef(false);
  const [page, setPage] = useState(
    () => Number(readUrlParam(keys.page, "1")) || 1,
  );
  const [limit, setLimit] = useState(
    () =>
      Number(readUrlParam(keys.limit, String(defaultPageSize))) ||
      defaultPageSize,
  );
  const [searchInput, setSearchInput] = useState(() =>
    readUrlParam(keys.search, ""),
  );
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    const from = readUrlParam(keys.dateFrom, "");
    const to = readUrlParam(keys.dateTo, "");
    if (!from && !to) return undefined;
    return {
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    };
  });
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);
  const [sorting, setSorting] = useState<SortingState>(() => {
    const sortBy = readUrlParam(keys.sortBy, "");
    const sortOrder = readUrlParam(keys.sortOrder, "");
    return sortBy ? [{ id: sortBy, desc: sortOrder === "desc" }] : [];
  });
  const [filterValues, setFilterValues] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      filters.forEach((f) => {
        const v = readUrlParam(f.key, "");
        if (v) initial[f.key] = v;
      });
      return initial;
    },
  );
  const [rowSelection, setRowSelection] = useState({});
  const [initialized, setInitialized] = useState(false);

  const thRefs = useRef<Record<string, HTMLTableCellElement | null>>({});
  const [stickyLeft, setStickyLeft] = useState<Record<string, number>>({});

  const showSkeleton = loading && !initialized;

  const [search, setSearch] = useState(() => readUrlParam(keys.search, ""));

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch((prev) => {
        if (prev === searchInput) return prev;

        setPage(1);
        return searchInput.trim();
      });
    }, 500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchInput]);

  useEffect(() => {
    if (!didMount.current) return;

    setPage(1);
  }, [dateRange?.from, dateRange?.to]);

  useEffect(() => {
    if (!didMount.current) return;

    if (isDynamic) {
      setPage(1);
    }
  }, [sorting]);

  useEffect(() => {
    if (!didMount.current) return;

    setPage(1);
  }, [filterValues]);

  useEffect(() => {
    didMount.current = true;
  }, []);

  useEffect(() => {
    setInitialized(false);
  }, [apiUrl, fetcher]);

  useEffect(() => {
    setRowSelection({});
  }, [page, limit, search, dateRange, sorting, filterValues]);

  const setFilterValue = useCallback((key: string, value: string) => {
    setFilterValues((prev) => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  }, []);

  useEffect(() => {
    if (!syncUrlFeature || typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);

    const setOrDelete = (key: string, value?: string) => {
      if (value) params.set(key, value);
      else params.delete(key);
    };

    setOrDelete(keys.page, page > 1 ? String(page) : undefined);
    setOrDelete(
      keys.limit,
      limit !== defaultPageSize ? String(limit) : undefined,
    );
    setOrDelete(keys.search, search || undefined);
    setOrDelete(keys.dateFrom, dateRange?.from?.toISOString());
    setOrDelete(keys.dateTo, dateRange?.to?.toISOString());
    const activeSort = sortingFeature ? sorting[0] : undefined;
    setOrDelete(keys.sortBy, activeSort?.id);
    setOrDelete(
      keys.sortOrder,
      activeSort ? (activeSort.desc ? "desc" : "asc") : undefined,
    );

    filters.forEach((f) => setOrDelete(f.key, filterValues[f.key]));

    const newUrl = `${window.location.pathname}?${params.toString()}`.replace(
      /\?$/,
      "",
    );
    window.history.replaceState({}, "", newUrl);
  }, [
    syncUrlFeature,
    page,
    limit,
    search,
    dateRange,
    sorting,
    filterValues,
    filters,
  ]);

  useEffect(() => {
    if (!isDynamic) return;

    let isCancelled = false;
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);

      const activeSort = sortingFeature ? sorting[0] : undefined;
      const formatDateParam = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
      };
      const params: DataTableQueryParams = {
        page,
        limit,
        search: searchFeature ? search || undefined : undefined,
        dateFrom:
          dateRangeFeature && dateRange?.from
            ? formatDateParam(dateRange.from)
            : undefined,

        dateTo:
          dateRangeFeature && dateRange?.to
            ? formatDateParam(dateRange.to)
            : undefined,

        sortBy: activeSort?.id,
        sortOrder: activeSort ? (activeSort.desc ? "desc" : "asc") : undefined,
        filters: Object.keys(filterValues).length ? filterValues : undefined,
      };

      try {
        let result: DataTableApiResponse<TData>;

        if (fetcher) {
          result = await fetcher(params);
        } else {
          const url = new URL(apiUrl as string, window.location.origin);

          url.searchParams.set(keys.page, String(params.page));
          url.searchParams.set(keys.limit, String(params.limit));

          if (params.search) {
            url.searchParams.set(keys.search, params.search);
          }

          if (params.dateFrom) {
            url.searchParams.set(keys.dateFrom, params.dateFrom);
          }

          if (params.dateTo) {
            url.searchParams.set(keys.dateTo, params.dateTo);
          }

          if (params.sortBy) {
            url.searchParams.set(keys.sortBy, params.sortBy);
          }

          if (params.sortOrder) {
            url.searchParams.set(keys.sortOrder, params.sortOrder);
          }

          Object.entries(params.filters ?? {}).forEach(([k, v]) => {
            url.searchParams.set(k, v);
          });

          Object.entries(extraParams ?? {}).forEach(([k, v]) => {
            if (v !== undefined) {
              url.searchParams.set(k, String(v));
            }
          });

          const res = await fetch(url.toString(), {
            signal: controller.signal,
          });

          const contentType = res.headers.get("content-type") ?? "";

          if (!contentType.includes("application/json")) {
            throw new Error(
              `Endpoint "${url.pathname}" tidak mengembalikan JSON.`,
            );
          }

          const json = await res.json();

          if (!res.ok) {
            throw new Error(getApiErrorMessage(json, res.status));
          }

          result = {
            data: json.data ?? json.results ?? [],
            total: json.total ?? json.meta?.total ?? (json.data ?? []).length,
          };
        }

        if (!isCancelled) {
          setData(result.data);
          setTotal(result.total);

          // HANYA hapus error kalau request berhasil
          setErrorMsg(null);
        }
      } catch (err) {
        if (!isCancelled && (err as Error).name !== "AbortError") {
          setErrorMsg(
            (err as Error).message || "Terjadi kesalahan saat mengambil data.",
          );

          setData([]);
          setTotal(0);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
          setInitialized(true);
        }
      }
    }

    loadData();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [
    isDynamic,
    page,
    limit,
    search,
    dateRange,
    sorting,
    sortingFeature,
    filterValues,
    apiUrl,
    fetcher,
    refreshTrigger,
    reloadKey,
  ]);

  useEffect(() => {
    if (!isDynamic && staticData) {
      setData(staticData);
      setTotal(staticData.length);
    }
  }, [isDynamic, staticData]);

  const numberedColumns = useMemo<ColumnDef<TData, any>[]>(() => {
    const selectColumn: ColumnDef<TData, any>[] = rowSelectionFeature
      ? [
          {
            id: "select",
            header: ({ table }) => (
              <Checkbox
                checked={
                  table.getIsAllPageRowsSelected()
                    ? true
                    : table.getIsSomePageRowsSelected()
                      ? "indeterminate"
                      : false
                }
                onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
                aria-label="Pilih semua baris"
              />
            ),
            enableSorting: false,
            cell: ({ row }) => (
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(v) => row.toggleSelected(!!v)}
                aria-label="Pilih baris"
              />
            ),
          },
        ]
      : [];

    return [
      ...selectColumn,
      {
        id: "number",
        header: "No",
        enableSorting: false,
        cell: ({ row }) => (page - 1) * limit + row.index + 1,
      },
      ...columns,
    ];
  }, [columns, page, limit, rowSelectionFeature]);

  const table = useReactTable({
    data,
    columns: numberedColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: isDynamic,
    manualFiltering: isDynamic,
    manualSorting: isDynamic,
    enableSorting: sortingFeature,
    enableRowSelection: rowSelectionFeature,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getRowId: getRowId,
    state: {
      sorting,
      rowSelection,
    },
  });

  useEffect(() => {
    if (!onSelectionChange) return;
    onSelectionChange(table.getSelectedRowModel().rows.map((r) => r.original));
  }, [rowSelection, data]);

  useLayoutEffect(() => {
    if (!stickyColumns || stickyColumns.length === 0) return;

    const measure = () => {
      let acc = 0;
      const next: Record<string, number> = {};
      stickyColumns.forEach((colId) => {
        next[colId] = acc;
        acc += thRefs.current[colId]?.offsetWidth ?? 0;
      });
      setStickyLeft(next);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [stickyColumns, data, numberedColumns]);

  const pageCount = Math.max(1, Math.ceil(total / limit));
  const pageItems = useMemo(
    () => getPageItems(page, pageCount),
    [page, pageCount],
  );

  const getRowColorClass = useCallback(
    (row: TData) => {
      const option = rowColorOptions.find((option) => option.condition(row));

      return option?.className ?? "";
    },
    [rowColorOptions],
  );

  const rangeFrom = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeTo = Math.min(total, page * limit);
  const selectedCount = Object.keys(rowSelection).length;
  const infoText = isDynamic
    ? `Menampilkan ${rangeFrom}–${rangeTo} dari ${total} data`
    : `${total} data`;

  const hasToolbar = searchFeature || dateRangeFeature || filters.length > 0;
  const isRefreshing = loading && initialized;

  return (
    <div className={`isolate min-w-0 ${className ?? ""}`}>
      {hasToolbar && (
        <div className="-m-1.5 mb-1.5 flex flex-wrap items-center [&>*]:m-1.5">
          {dateRangeFeature && (
            <div className="flex w-full items-center space-x-2 sm:w-auto">
              <Popover open={fromOpen} onOpenChange={setFromOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={`${btnClass} ${dateRange?.from ? "" : "text-muted-foreground"}`}
                  >
                    <CalendarDays
                      className="mr-2 h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {dateRange?.from
                      ? formatDisplayDate(dateRange.from)
                      : "Tanggal awal"}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto overflow-hidden p-0"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={dateRange?.from}
                    defaultMonth={dateRange?.from}
                    captionLayout="dropdown"
                    disabled={
                      dateRange?.to ? { after: dateRange.to } : undefined
                    }
                    onSelect={(d) => {
                      setDateRange((prev) => ({ from: d, to: prev?.to }));
                      setFromOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>

              <span className="text-sm text-muted-foreground">s/d</span>

              <Popover open={toOpen} onOpenChange={setToOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={`${btnClass} ${dateRange?.to ? "" : "text-muted-foreground"}`}
                  >
                    <CalendarDays
                      className="mr-2 h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {dateRange?.to
                      ? formatDisplayDate(dateRange.to)
                      : "Tanggal akhir"}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto overflow-hidden p-0"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={dateRange?.to}
                    defaultMonth={dateRange?.to}
                    captionLayout="dropdown"
                    disabled={
                      dateRange?.from ? { before: dateRange.from } : undefined
                    }
                    onSelect={(d) => {
                      setDateRange((prev) => ({ from: prev?.from, to: d }));
                      setToOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          {filters.map((f) => (
            <div key={f.key} className="flex items-center space-x-2">
              <label
                htmlFor={`filter-${f.key}`}
                className="text-sm text-muted-foreground"
              >
                {f.label}
              </label>
              <Select
                value={filterValues[f.key] ?? "__all__"}
                onValueChange={(v) =>
                  setFilterValue(f.key, v === "__all__" ? "" : v)
                }
              >
                <SelectTrigger
                  id={`filter-${f.key}`}
                  className="h-9 w-auto min-w-[9.5rem]"
                >
                  <SelectValue placeholder={f.placeholder ?? "Semua"} />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    <SelectItem value="__all__">
                      {f.placeholder ?? "Semua"}
                    </SelectItem>
                    {f.options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          ))}

          {searchFeature && (
            <div className="relative w-full sm:ml-auto sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -mt-2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className={`h-9 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm shadow-sm transition-shadow placeholder:text-muted-foreground focus:border-ring ${focusRing}`}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          )}
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl border bg-background shadow-sm">
        {isRefreshing && (
          <div
            role="progressbar"
            aria-label="Memuat data"
            className="absolute left-0 right-0 top-0 z-[3] h-0.5 animate-pulse bg-primary"
          />
        )}

        <div className="min-w-0 overflow-x-auto">
          {showSkeleton ? (
            <TableSkeleton columns={numberedColumns.length} rows={limit} />
          ) : (
            <table
              className="w-full border-separate border-spacing-0 text-sm"
              aria-busy={loading}
            >
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const canSort =
                        sortingFeature && header.column.getCanSort();
                      const sortDir = header.column.getIsSorted();
                      const isSticky = stickyColumns?.includes(
                        header.column.id,
                      );
                      const colId = header.column.id;

                      return (
                        <th
                          key={header.id}
                          ref={(el) => {
                            if (isSticky) thRefs.current[colId] = el;
                          }}
                          aria-sort={
                            sortDir === "asc"
                              ? "ascending"
                              : sortDir === "desc"
                                ? "descending"
                                : canSort
                                  ? "none"
                                  : undefined
                          }
                          style={
                            isSticky
                              ? { left: stickyLeft[colId] ?? 0 }
                              : undefined
                          }
                          className={`whitespace-nowrap border-b bg-muted px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground ${
                            colId === "number" ? "w-14" : ""
                          } ${colId === "select" ? "w-11" : ""} ${
                            isSticky ? "sticky z-[2]" : ""
                          }`}
                        >
                          {header.isPlaceholder ? null : canSort ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className={`group -mx-1 inline-flex select-none items-center rounded px-1 uppercase tracking-wider hover:text-foreground ${focusRing} ${
                                sortDir ? "text-foreground" : ""
                              }`}
                            >
                              <span>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                              </span>
                              {sortDir === "asc" ? (
                                <ArrowUp
                                  className="ml-1.5 h-3.5 w-3.5 text-primary"
                                  aria-hidden="true"
                                />
                              ) : sortDir === "desc" ? (
                                <ArrowDown
                                  className="ml-1.5 h-3.5 w-3.5 text-primary"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronsUpDown
                                  className="ml-1.5 h-3.5 w-3.5 opacity-40 transition-opacity group-hover:opacity-100"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>

              <tbody
                className={`[&>tr:last-child>td]:border-b-0 ${
                  isRefreshing ? "opacity-60 transition-opacity" : ""
                }`}
              >
                {errorMsg ? (
                  <tr>
                    <td colSpan={numberedColumns.length} className="px-4">
                      <div
                        role="alert"
                        className="flex flex-col items-center whitespace-pre-line py-12 text-center text-destructive"
                      >
                        <AlertCircle
                          className="mb-2 h-7 w-7 opacity-80"
                          aria-hidden="true"
                        />
                        {errorMsg}
                        {isDynamic && (
                          <button
                            type="button"
                            onClick={() => setReloadKey((k) => k + 1)}
                            className={`mt-3 rounded-md border px-3 py-1 text-xs text-foreground transition-colors hover:bg-muted ${focusRing}`}
                          >
                            Coba lagi
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => {
                    const colorClass = getRowColorClass(row.original);

                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${
                          colorClass || "bg-background hover:bg-muted"
                        }`}
                      >
                        {row.getVisibleCells().map((cell) => {
                          const colId = cell.column.id;
                          const isSticky = stickyColumns?.includes(colId);

                          return (
                            <td
                              key={cell.id}
                              style={
                                isSticky
                                  ? { left: stickyLeft[colId] ?? 0 }
                                  : undefined
                              }
                              className={`border-b bg-inherit px-4 py-3 ${
                                colId === "number"
                                  ? "w-14 tabular-nums text-muted-foreground"
                                  : ""
                              } ${colId === "select" ? "w-11" : ""} ${
                                isSticky ? "sticky z-[1]" : ""
                              }`}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={numberedColumns.length} className="px-4">
                      <div className="flex flex-col items-center py-12 text-center text-muted-foreground">
                        <Inbox
                          className="mb-2 h-7 w-7 opacity-70"
                          aria-hidden="true"
                        />
                        Tidak ada data
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {(rowsPerPageFeature || paginationFeature) && (
        <div className="-m-1.5 mt-1.5 flex flex-wrap items-center justify-between [&>*]:m-1.5">
          <div className="flex items-center space-x-2">
            {rowsPerPageFeature && (
              <>
                <label
                  htmlFor="select-rows-per-page"
                  className="text-sm text-muted-foreground"
                >
                  Baris per halaman
                </label>
                <Select
                  value={String(limit)}
                  onValueChange={(v) => {
                    setLimit(Number(v));
                    setPage(1);
                  }}
                >
                  <SelectTrigger id="select-rows-per-page" className="h-9 w-20">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent align="start">
                    <SelectGroup>
                      {pageSizeOptions.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </>
            )}
            <span
              className="pl-2 text-sm text-muted-foreground"
              aria-live="polite"
            >
              {infoText}
              {rowSelectionFeature && selectedCount > 0
                ? ` · ${selectedCount} dipilih`
                : ""}
            </span>
          </div>

          {paginationFeature && (
            <nav
              className="flex items-center space-x-1"
              aria-label="Navigasi halaman"
            >
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={`${pageBtnClass} ${pageBtnIdle} disabled:hover:bg-transparent`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {pageItems.map((item) =>
                typeof item === "string" ? (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="min-w-[1.5rem] text-center text-muted-foreground"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Halaman ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    onClick={() => setPage(item)}
                    className={`${pageBtnClass} ${
                      item === page
                        ? "border-primary bg-primary/10 font-semibold text-primary"
                        : pageBtnIdle
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={page >= pageCount}
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                className={`${pageBtnClass} ${pageBtnIdle} disabled:hover:bg-transparent`}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
