import axiosInstance from "../axiosInstance";

interface FetchUserCommissionsParams {
  user_id: string;
  page?: number;
  limit?: number;
}

export async function fetchUserCommissions({
  user_id,
  page = 1,
  limit = 10,
}: FetchUserCommissionsParams) {
  const response = await axiosInstance.get(`/user-commissions/${user_id}`, {
    params: {
      page,
      limit,
    },
  });
  return response.data.data;
}
