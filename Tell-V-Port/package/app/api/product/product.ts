import axiosInstance from "../../api/axiosInstance";

export const fetchProductsApi = async ({ pageParam = "", categoryId }: { pageParam: string, categoryId?: string }) => {
  if(categoryId){
    const response = await axiosInstance.get(`/products?limit=10&cursor=${pageParam}&categoryId=${categoryId}`);
  return response.data.data;
  }
  else{
    const response = await axiosInstance.get(`/products?limit=10&cursor=${pageParam}`);
  return response.data.data;
  }
  
};

export const fetchProductById = async (productId: string) => {
  const response = await axiosInstance.get(`/products/${productId}`);
  return response.data.data;
};