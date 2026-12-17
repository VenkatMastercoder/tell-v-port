// api/orderApi.ts
import axiosInstance from "../../api/axiosInstance";
import axios from "axios";
import { ApiResponse, OrderDetail, OrdersResponse, OrderTrackingItem } from "../../types/orders/OrdersTypes";

export const orderApi = {
  fetchOrders: async (userId: string, page: number = 1, limit: number = 10) => {
    try {
      const response = await axiosInstance.get<ApiResponse<OrdersResponse>>(
        `/orders/my-order?user_id=${userId}&page=${page}&limit=${limit}`
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || 'Failed to fetch orders');
      }
      throw new Error('An unexpected error occurred while fetching orders');
    }
  },

  fetchOrderDetails: async (orderId: string) => {
    try {
      const response = await axiosInstance.get<ApiResponse<OrderDetail>>(`/orders/my-order/${orderId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || 'Failed to fetch order details');
      }
      throw new Error('An unexpected error occurred while fetching order details');
    }
  },

  fetchOrderTracking: async (orderId: string) => {
    try {
      const response = await axiosInstance.get<ApiResponse<OrderTrackingItem[]>>(`/orders/my-order-status/${orderId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || 'Failed to fetch order tracking');
      }
      throw new Error('An unexpected error occurred while fetching order tracking');
    }
  }
};