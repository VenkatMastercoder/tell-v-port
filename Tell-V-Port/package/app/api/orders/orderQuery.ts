// queries/useOrderQueries.ts
import { useQuery } from "@tanstack/react-query";
import { orderApi } from "./orderApi";

export const useOrders = (userId: string, page: number, limit: number) => {
  return useQuery({
    queryKey: ["orders", userId, page, limit],
    queryFn: () => orderApi.fetchOrders(userId, page, limit),
    placeholderData: (prev) => prev,
    staleTime: 0, // Data is always considered stale
    gcTime: 0, // Don't cache the data (formerly cacheTime)
    refetchOnMount: true, // Refetch when component mounts
  });
};

export const useOrderDetails = (orderId: string) => {
  return useQuery({
    queryKey: ["orderDetails", orderId],
    queryFn: () => orderApi.fetchOrderDetails(orderId),
  });
};

export const useOrderTracking = (orderId: string) => {
  return useQuery({
    queryKey: ["orderTracking", orderId],
    queryFn: () => orderApi.fetchOrderTracking(orderId),
  });
};
