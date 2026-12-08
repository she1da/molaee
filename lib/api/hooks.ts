"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applyAction, type OrderAction } from "@/lib/domain/order-machine";
import type { NewOrder, Order } from "@/lib/domain/schemas";
import { getApi } from "./browser";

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

interface ActionVariables {
  id: string;
  action: OrderAction;
}

/**
 * Applies an order action optimistically with the same state machine the API uses,
 * so the UI updates at once and rolls back if the server refuses.
 */
export function useOrderAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: ActionVariables) => getApi().updateOrder(id, action),
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.orders });
      const previousList = queryClient.getQueryData<Order[]>(queryKeys.orders);
      const previousOrder = queryClient.getQueryData<Order>(queryKeys.order(id));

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
          previousList.map((o) => (o.id === id ? optimistic(o) : o)),
        );
      }
      if (previousOrder) queryClient.setQueryData(queryKeys.order(id), optimistic(previousOrder));
      return { previousList, previousOrder };
    },
    onError: (_error, { id }, context) => {
      if (context?.previousList) queryClient.setQueryData(queryKeys.orders, context.previousList);
      if (context?.previousOrder)
        queryClient.setQueryData(queryKeys.order(id), context.previousOrder);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.orders }),
  });
}

export function useResetDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => getApi().reset(),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
