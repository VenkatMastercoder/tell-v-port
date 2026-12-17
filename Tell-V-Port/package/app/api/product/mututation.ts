import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchProductsApi } from "./product";


export const useProductsInfiniteQuery = () => {
  return useInfiniteQuery({
    queryKey: ["products"],
    initialPageParam: '',
    queryFn: ({ pageParam }) => fetchProductsApi({ pageParam }),
    getNextPageParam: (lastPage) => lastPage.meta?.next_cursor || undefined,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useProductsByCategoriesInfiniteQuery = (category_id?:string) => {
  return useInfiniteQuery({
    queryKey: ["products", {category_id}],
    initialPageParam: '',
    queryFn: ({ pageParam }) => fetchProductsApi({ pageParam, categoryId:category_id }),
    getNextPageParam: (lastPage) => lastPage.meta?.next_cursor || undefined,
  });
};
