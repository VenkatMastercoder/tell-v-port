// types/OrderTypes.ts
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}


export interface OrderProduct {
  product: {
    product_id: string;
    product_title: string;
    thumbnail_url: string;
    description: string;
  };
  quantity: number;
}

export interface Order {
  order_id: string;
  status: string;
  fulfillment_status: string;
  total_order_amount: number;
  created_at: string;
}

export interface OrdersResponse {
  data: Order[];
  meta: {
    pagination: {
      total_orders: number;
      limit: number;
      current_page: number;
      total_pages: number;
    };
  };
}

export interface OrderDetail extends Order {
  user: {
    name: string;
    email: string;
    mobile_number: string;
  };
  products: OrderProduct[];
}

export interface OrderTrackingItem {
  status: string;
  message: string;
  timestamp: string;
}