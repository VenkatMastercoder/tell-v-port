import axiosInstance from "../axiosInstance";

export const fetchAppHomeData = async () => {
  const response = await axiosInstance.get("/app-home");
  return response.data.data;
};
