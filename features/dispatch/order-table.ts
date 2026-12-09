import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_equals,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  type SortFn,
} from "@tanstack/react-table";
import { getLine } from "@/lib/catalog/data";
import { DELIVERY_LABEL } from "@/lib/domain/labels";
import type { Order, OrderStatus, Urgency } from "@/lib/domain/schemas";

/** Table configuration lives at module scope so the table's inputs stay stable between renders. */

export const orderTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { equals: filterFn_equals, includesString: filterFn_includesString },
});

type Features = typeof orderTableFeatures;

const STATUS_ORDER: OrderStatus[] = [
  "requested",
  "approved",
  "picking",
  "in_transit",
  "delivered",
  "cancelled",
];
const URGENCY_ORDER: Urgency[] = ["machine_down", "planned"];

const byRank =
  <T extends string>(ranking: readonly T[]): SortFn<Features, Order> =>
  (a, b, columnId) =>
    ranking.indexOf(a.getValue<T>(columnId)) - ranking.indexOf(b.getValue<T>(columnId));

export const whereLabel = (order: Order) =>
  `${getLine(order.location.lineId)?.name ?? order.location.lineId}, ${order.location.station}`;

const helper = createColumnHelper<Features, Order>();

export const orderColumns = helper.columns([
  helper.accessor("id", { header: "Request", sortFn: "alphanumeric" }),
  helper.accessor("partName", { header: "Part", sortFn: "alphanumeric" }),
  helper.accessor(whereLabel, { id: "where", header: "Where", sortFn: "alphanumeric" }),
  helper.accessor("urgency", {
    header: "Urgency",
    filterFn: "equals",
    sortFn: byRank(URGENCY_ORDER),
    enableGlobalFilter: false,
  }),
  helper.accessor((o) => DELIVERY_LABEL[o.delivery], {
    id: "delivery",
    header: "Brought by",
    filterFn: "equals",
    sortFn: "alphanumeric",
    enableGlobalFilter: false,
  }),
  helper.accessor("status", {
    header: "Status",
    filterFn: "equals",
    sortFn: byRank(STATUS_ORDER),
    enableGlobalFilter: false,
  }),
  // ISO timestamps sort correctly as strings. Ascending age = newest first.
  helper.accessor("createdAt", {
    id: "age",
    header: "Age",
    sortFn: (a, b) => b.original.createdAt.localeCompare(a.original.createdAt),
    enableGlobalFilter: false,
  }),
]);

export type OrderColumnId = "id" | "partName" | "where" | "urgency" | "delivery" | "status" | "age";

export function countByStatus(orders: Order[]): Record<OrderStatus, number> {
  const counts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const order of orders) counts[order.status] += 1;
  return counts;
}
