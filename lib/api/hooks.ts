"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applyAction, type OrderAction } from "@/lib/domain/order-machine";
import type { NewOrder, Order } from "@/lib/domain/schemas";
import { getApi } from "./browser";

export const ORDER_ACTION_KEY = ["order-action"] as const;

export const queryKeys = {
  orders: ["orders"] as const,
  order: (id: string) => ["orders", id] as const,
};

export function useOrders() {
  return useQuery({ queryKey: queryKeys.orders, queryFn: () => getApi().listOrders() });
}

export function useOrder(id: string) {
  return useQuery({ queryKey: queryKeys.order(id), queryFn: () => getApi().getOrder(id) });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewOrder) => getApi().createOrder(input),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.order(order.id), order);
      return queryClient.invalidateQueries({ queryKey: queryKeys.orders });
    },
  });
}

/**
 * Applies an action to one order. The UI updates at once using the same state machine
 * the API uses, and rolls back if the server refuses.
 *
 * Actions on the same order run one after another (`scope`), so a quick second click
 * can't overtake the first save. Lists refetch only after the last pending action, so
 * the screen never flickers back to an older state in between.
 */
export function useOrderAction(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ORDER_ACTION_KEY,
    scope: { id: `order:${orderId}` },
    mutationFn: (action: OrderAction) => getApi().updateOrder(orderId, action),
    onMutate: async (action) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.orders });
      const previousList = queryClient.getQueryData<Order[]>(queryKeys.orders);
      const previousOrder = queryClient.getQueryData<Order>(queryKeys.order(orderId));

      const optimistic = (order: Order) => {
        try {
          return applyAction(order, action, new Date());
        } catch {
          return order; // Let the server answer with the real error.
        }
      };
      if (previousList) {
        queryClient.setQueryData<Order[]>(
          queryKeys.orders,
          previousList.map((o) => (o.id === orderId ? optimistic(o) : o)),
        );
      }
      if (previousOrder) {
        queryClient.setQueryData(queryKeys.order(orderId), optimistic(previousOrder));
      }
      return { previousList, previousOrder };
    },
    onError: (_error, _action, context) => {
      if (context?.previousList) queryClient.setQueryData(queryKeys.orders, context.previousList);
      if (context?.previousOrder) {
        queryClient.setQueryData(queryKeys.order(orderId), context.previousOrder);
      }
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ORDER_ACTION_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      }
    },
  });
}

export function useResetDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => getApi().reset(),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
