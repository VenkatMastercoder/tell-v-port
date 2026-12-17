import { useQuery } from "@tanstack/react-query";
import { fetchUserCommissions } from "./queries";

export function useUserCommissions(
  userID: string | undefined,
  page: number,
  limit = 10
) {
  return useQuery({
    queryKey: ["userCommissions", userID, page],
    queryFn: () =>
      fetchUserCommissions({
        user_id: userID!,
        page,
        limit,
      }),
    enabled: !!userID,
    staleTime: 30000, // adjust to your preference
    retry: 2,
  });
}
