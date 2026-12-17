import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import ProductBasic from "./ProductBasic";
import ProductVariant from "./ProductVariant";
import ProductSubVariant from "./ProductSubVariant";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { fetchProductById } from "../../api/product/product";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@react-navigation/native";
import ErrorState from "../../components/ErrorState/ErrorState";
import { COLORS } from "../../constants/theme";
import { useProductsInfiniteQuery } from "../../api/product/mututation";

type ProductsDetailsScreenProps = StackScreenProps<
  RootStackParamList,
  "ProductsDetails"
>;

export const ProductDetails = ({
  route,
  navigation,
}: ProductsDetailsScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const { product_id, product_type } = route.params;
  const { refetch } = useProductsInfiniteQuery();

  // API call using TanStack Query
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["productDetails", product_id],
    queryFn: () => fetchProductById(product_id),
    staleTime: 50000,
  });

  // Render loading or error states
  if (isLoading || isFetching) {
    return (
      <View
        style={{
          display: "flex",
          justifyContent: "center",
          alignContent: "center",
          height: "100%",
        }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <ErrorState
        onRetry={async () => {
          await refetch();
        }}
      />
    );
  }
  // Render the appropriate component based on product_type
  const renderProduct = () => {
    switch (product_type) {
      case "SIMPLE":
        return <ProductBasic data={data} navigation={navigation} />;
      case "WITH_VARIANTS":
        return <ProductVariant data={data} navigation={navigation} />;
      case "WITH_SUBVARIANTS":
        return <ProductSubVariant data={data} navigation={navigation} />;
      default:
        return (
          <View>
            <Text>Invalid product type</Text>
          </View>
        );
    }
  };

  return <View style={{ flex: 1 }}>{renderProduct()}</View>;
};

export default ProductDetails;
