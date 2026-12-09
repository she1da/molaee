"use client";

import { useTable, type ColumnFiltersState, type SortingState } from "@tanstack/react-table";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  HardHat,
  Inbox,
  Search,
  Truck,
} from "lucide-react";
import { useLayoutEffect, useMemo, useState } from "react";
import { SimulateSwitch } from "@/components/shell/demo-controls";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { StatusBadge, StatusDot } from "@/components/ui/status-badge";
import { useOrders } from "@/lib/api/hooks";
import { DELIVERY_LABEL, STATUS_SHORT, URGENCY_LABEL } from "@/lib/domain/labels";
import { byPriority, isUrgent } from "@/lib/domain/priority";
import type { Order, OrderStatus } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { cn, formatAge } from "@/lib/utils";
import { OrderPanel } from "./order-panel";
import { countByStatus, orderColumns, orderTableFeatures, type OrderColumnId } from "./order-table";

const STATUSES: OrderStatus[] = [
  "requested",
  "approved",
  "picking",
  "in_transit",
  "delivered",
  "cancelled",
];
const EMPTY: Order[] = [];

export function DispatchBoard() {
  const orders = useOrders();
  const now = useNow();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Hidden routes stay mounted: close the panel when the dispatcher navigates away.
  useLayoutEffect(() => () => setSelectedId(null), []);

  const data = orders.data ?? EMPTY;
  const prioritised = useMemo(() => [...data].sort(byPriority), [data]);
  const selected = data.find((o) => o.id === selectedId);

  if (orders.isPending) return <LoadingBlock label="Loading requests" rows={6} />;
  if (orders.isError) return <ErrorState error={orders.error} onRetry={() => orders.refetch()} />;

  return (
    <>
      <OrderGrid orders={prioritised} now={now} onOpen={setSelectedId} />
      <Sheet
        open={selected !== undefined}
        onOpenChange={(open) => !open && setSelectedId(null)}
        title={selected ? `${selected.id} · ${selected.partName}` : ""}
        description={
          selected
            ? `Requested ${now ? formatAge(selected.createdAt, now) + " ago" : ""}`
            : undefined
        }
      >
        {selected && <OrderPanel key={selected.id} order={selected} />}
      </Sheet>
    </>
  );
}

function OrderGrid({
  orders,
  now,
  onOpen,
}: {
  orders: Order[];
  now: Date | null;
  onOpen: (id: string) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useTable({
    features: orderTableFeatures,
    columns: orderColumns,
    data: orders,
    getRowId: (row) => row.id,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    enableSortingRemoval: true,
  });

  const filterValue = (id: OrderColumnId) =>
    (columnFilters.find((f) => f.id === id)?.value as string | undefined) ?? "";
  const setFilter = (id: OrderColumnId, value: string) =>
    table.getColumn(id)?.setFilterValue(value || undefined);

  const counts = countByStatus(orders);
  const statusFilter = filterValue("status");
  const rows = table.getRowModel().rows;
  const filtered = columnFilters.length > 0 || globalFilter !== "";
  const clearFilters = () => {
    setColumnFilters([]);
    setGlobalFilter("");
  };

  return (
    <div className="flex flex-col gap-5">
      <div
        className="grid grid-cols-3 gap-2 sm:grid-cols-6"
        role="group"
        aria-label="Filter by status"
      >
        {STATUSES.map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter("status", active ? "" : status)}
              className={cn(
                "flex flex-col items-start gap-0.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-left transition-colors hover:border-line-strong md:gap-1 md:py-2.5",
                active && "border-primary ring-2 ring-primary/25",
              )}
            >
              <span className="flex items-center gap-1.5 text-xs text-muted">
                <StatusDot status={status} />
                {STATUS_SHORT[status]}
              </span>
              <span className="text-lg font-semibold tabular-nums md:text-2xl">
                {counts[status]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            type="search"
            aria-label="Search requests"
            placeholder="Search ID, part or station"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex glove:max-sm:grid-cols-1">
          <Select
            aria-label="Status"
            value={statusFilter}
            onChange={(e) => setFilter("status", e.target.value)}
            className="md:w-40"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_SHORT[s]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Delivery"
            value={filterValue("delivery")}
            onChange={(e) => setFilter("delivery", e.target.value)}
            className="md:w-48"
          >
            <option value="">All deliveries</option>
            {Object.values(DELIVERY_LABEL).map((label) => (
              <option key={label}>{label}</option>
            ))}
          </Select>
        </div>
        <div className="md:ml-2">
          <SimulateSwitch />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p aria-live="polite">
          {rows.length} of {orders.length} requests
          {sorting.length === 0 ? " · sorted by priority" : ""}
        </p>
        <div className="flex gap-2">
          {sorting.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setSorting([])}>
              Sort by priority
            </Button>
          )}
          {filtered && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={filtered ? "No requests match these filters" : "No requests yet"}
          action={
            filtered && (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Wide screens: a sortable table. */}
          <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-surface-2 text-left text-xs text-muted">
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      return (
                        <th
                          key={header.id}
                          scope="col"
                          aria-sort={
                            sorted === "asc"
                              ? "ascending"
                              : sorted === "desc"
                                ? "descending"
                                : undefined
                          }
                          className="px-3 py-2 font-medium"
                        >
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="-mx-1 inline-flex items-center gap-1 rounded px-1 py-0.5 hover:text-ink"
                          >
                            <table.FlexRender header={header} />
                            {sorted === "asc" ? (
                              <ArrowUp aria-hidden className="size-3.5" />
                            ) : sorted === "desc" ? (
                              <ArrowDown aria-hidden className="size-3.5" />
                            ) : (
                              <ChevronsUpDown aria-hidden className="size-3.5 opacity-50" />
                            )}
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => {
                  const order = row.original;
                  const urgent = isUrgent(order);
                  return (
                    <tr
                      key={row.id}
                      onClick={() => onOpen(order.id)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-surface-2",
                        urgent && "bg-danger-soft/60 hover:bg-danger-soft",
                      )}
                    >
                      <td
                        className={cn(
                          "px-3 py-2.5 font-mono text-xs",
                          urgent && "border-l-4 border-danger",
                        )}
                      >
                        {order.id}
                      </td>
                      <td className="px-3 py-2.5">
                        {/* The real control for keyboard and screen-reader users. */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpen(order.id);
                          }}
                          className="text-left font-medium hover:underline"
                        >
                          {order.partName}
                          {order.quantity > 1 && ` × ${order.quantity}`}
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-muted">{row.getValue<string>("where")}</td>
                      <td className="px-3 py-2.5">
                        {order.urgency === "machine_down" ? (
                          <span className="inline-flex items-center gap-1 font-medium text-danger">
                            <AlertTriangle aria-hidden className="size-3.5" />
                            {URGENCY_LABEL.machine_down}
                          </span>
                        ) : (
                          <span className="text-muted">{URGENCY_LABEL.planned}</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <DeliveryLabel order={order} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={order.status} short />
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-muted tabular-nums">
                        {now ? formatAge(order.createdAt, now) : "–"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Narrow screens: the same rows as cards. */}
          <ul className="flex flex-col gap-2 md:hidden">
            {rows.map(({ original: order }) => (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => onOpen(order.id)}
                  className={cn(
                    "flex w-full flex-col gap-2 rounded-xl border border-line bg-surface p-3 text-left",
                    isUrgent(order) && "border-l-4 border-l-danger bg-danger-soft/60",
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-medium">
                      {order.partName}
                      {order.quantity > 1 && ` × ${order.quantity}`}
                    </span>
                    <StatusBadge status={order.status} short />
                  </span>
                  <span className="text-sm text-muted">
                    <span className="font-mono">{order.id}</span> · {order.location.station}
                    {now && ` · ${formatAge(order.createdAt, now)}`}
                  </span>
                  <span className="flex items-center gap-3 text-sm">
                    {order.urgency === "machine_down" && (
                      <span className="inline-flex items-center gap-1 font-medium text-danger">
                        <AlertTriangle aria-hidden className="size-3.5" />
                        Machine down
                      </span>
                    )}
                    <DeliveryLabel order={order} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function DeliveryLabel({ order }: { order: Order }) {
  const Icon = order.delivery === "expert" ? HardHat : Truck;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon aria-hidden className="size-3.5 text-muted" />
      {order.delivery === "expert" ? "Expert" : "Runner"}
    </span>
  );
}
