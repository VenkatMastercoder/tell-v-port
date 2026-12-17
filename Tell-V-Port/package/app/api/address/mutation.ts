import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import axiosInstance from "../../api/axiosInstance";
import { addressSchema } from "../../screens/Payment/AddDeliveryAddress";
import { fetchSavedAdrressByUserId } from "./queries";

// Types
type AddressFormData = z.infer<typeof addressSchema>;

interface Address extends AddressFormData {
  user_address_id: string;
  created_at: string;
  updated_at: string;
}

interface AddressResponse {
  success: boolean;
  message: string;
  data: Address;
}

interface AddressesResponse {
  success: boolean;
  data: Address[];
}

// Custom hook for fetching addresses
export const useAddresses = (user_id: string | undefined) => {
  return useQuery({
    queryKey: ["addresses", user_id],
    queryFn: () => fetchSavedAdrressByUserId(user_id!),
    enabled: !!user_id,
    staleTime: 30000, // 30 seconds
    retry: 2, // Retry failed requests twice
    select: (data) => {
      // Optional: Transform or sort the data before returning
      return data.sort((a: any, b: any) => {
        // Sort by default address first, then by creation date
        if (a.is_default_address === b.is_default_address) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.is_default_address ? -1 : 1;
      });
    },
  });
};

// Custom hook for address mutations
export const useAddressSubmission = (navigation: any, userId: string, type: string, productOrderType: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AddressFormData) => {
      const response = await axiosInstance.post(
        `/users/address/${userId}`,
        {
          ...data,
          address_type: data.address_type.toUpperCase(),
        }
      );
      return response.data;
    },

    // Optimistic update
    onMutate: async (newAddress) => {
      await queryClient.cancelQueries({ queryKey: ["addresses", userId] });
      const previousAddresses = queryClient.getQueryData<Address[]>(["addresses", userId]);

      if (!previousAddresses) return { previousAddresses };

      const isExisting = previousAddresses.find(addr => addr.user_address_id === newAddress.user_address_id);

      if (isExisting) {
        queryClient.setQueryData<Address[]>(
          ["addresses", userId],
          previousAddresses.map(addr =>
            addr.user_address_id === newAddress.user_address_id
              ? { ...addr, ...newAddress }  // Update fields but keep existing timestamps
              : addr
          )
        );
      } else {
        queryClient.setQueryData<Address[]>(
          ["addresses", userId],
          [...previousAddresses, {
            ...newAddress,
            user_address_id: `temp-${Date.now()}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }]
        );
      }

      return { previousAddresses };
    },

    onError: (error, variables, context) => {
      // Rollback to the previous state on error
      if (context?.previousAddresses) {
        queryClient.setQueryData(["addresses", userId], context.previousAddresses);
      }

      // Error handling (you can customize this part)
      console.error("Failed to save address:", error);
    },

    onSuccess: (response, variables) => {
      const newAddress = response.data;

      // Update the Address or Create a New One
      queryClient.setQueryData<Address[]>(["addresses", userId], (old = []) => {
        if (variables.user_address_id) {
          // Update
          return old.map(addr => addr.user_address_id === variables.user_address_id ? newAddress : addr);
        } else {
          // Create
          const filteredAddresses = old.filter(addr => !addr.user_address_id.startsWith("temp-"));
          return [...filteredAddresses, newAddress];
        }
      });

      // handle default
      if (variables.is_default_address) {
        queryClient.setQueryData<Address[]>(["addresses", userId], (old = []) => {
          return old.map(addr => ({
            ...addr,
            is_default_address: addr.user_address_id === newAddress.user_address_id,
          }));
        });
      }

      {
        type === "NEW" ? navigation.navigate("SavedAddress") : navigation.navigate("DeliveryAddress", {
          user_id: response?.data?.user_id!,
          type: productOrderType
        });
      }
    },

    onSettled: () => {
      // Always refetch after error or success to ensure cache consistency for 100% accuracy.
      queryClient.invalidateQueries({ queryKey: ["addresses", userId] });
    },
  });
};

// Custom a hook for deleting addresses
export const useDeleteAddress = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (addressId: string) => {
      const response = await axiosInstance.delete(`/users/address/${addressId}`);
      return response.data;
    },

    // Similar optimistic update pattern
    onMutate: async (addressId) => {
      await queryClient.cancelQueries({ queryKey: ["addresses", userId] });
      const previousAddresses = queryClient.getQueryData<Address[]>(["addresses", userId]);

      if (previousAddresses) {
        queryClient.setQueryData<Address[]>(["addresses", userId], (old = []) =>
          old.filter(address => address.user_address_id !== addressId)
        );
      }

      return { previousAddresses };
    },

    onError: (err, variables, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(["addresses", userId], context.previousAddresses);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses", userId] });
    },
  });
};