import { UserData } from "../../types/users/types";
import axiosInstance from "../axiosInstance";

// API call to fetch user profile
export const fetchUserProfileApi = async (userId: string) => {
  const response = await axiosInstance.get(`/users/${userId}`);
  return response.data;
};

export const updateUserProfileApi = async (userId: string, updatedUserData: Partial<UserData>) => {
  const response = await axiosInstance.put(`/users/${userId}`, updatedUserData);
  return response.data;
};