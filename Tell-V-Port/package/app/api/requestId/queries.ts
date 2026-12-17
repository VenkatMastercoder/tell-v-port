import axiosInstance from "../axiosInstance";

export const fetchDummyIdByUserIdApi = async ({ user_id, role, limit, page }: { user_id: string, role: string, limit: number, page: number }) => {
  const response = await axiosInstance.get(`/users/dummy-id-requests/${user_id}?page=${page}&limit=${limit}&role=${role}`);
  return response.data.data;
};

export const requestDummyIdsApi = async ({ user_id, requested_count }: { user_id: string; requested_count: number }) => {
  const response = await axiosInstance.post("/users/request-dummy-ids", {
    user_id,
    requested_count,
  });
  return response.data;
};