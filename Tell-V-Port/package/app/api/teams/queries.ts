import axiosInstance from "../axiosInstance";

// Fetch children by parent ID
export const fetchChildrenByParentId = async ({ parent_id, role, limit, page }: { parent_id: string, role: string, limit: number, page: number }) => {
  const data = await axiosInstance.get(`/users/parent?user_id=${parent_id}&role=${role}&limit=${limit}&page=${page}&search=`
  );
  return data.data.data;
};