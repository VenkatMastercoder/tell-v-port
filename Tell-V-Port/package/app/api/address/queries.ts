import axiosInstance from "../axiosInstance";

// Fetch all the Saved Address By user ID
export const fetchSavedAdrressByUserId = async ( user_id:any) => {
  const response = await axiosInstance.get(`/users/address?userId=${user_id}`
  );
  return response.data.data;
};