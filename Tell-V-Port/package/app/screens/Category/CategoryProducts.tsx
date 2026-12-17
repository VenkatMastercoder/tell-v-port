import React, { useCallback, useState } from "react";
import { useTheme } from "@react-navigation/native";
import {
  View,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import Header from "../../layout/Header";
import ProductCard from "../../components/Products/ProductCard";
import { useProductsByCategoriesInfiniteQuery } from "../../api/product/mututation";
import useWishListStore from "../../store/useWishList";
import { Feather } from "@expo/vector-icons";
import * as Burnt from "burnt";
import ErrorState from "../../components/ErrorState/ErrorState";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
type ProductsScreenProps = StackScreenProps<
  RootStackParamList,
  "CategoryProducts"
>;

const CategoryProducts = ({ navigation, route }: ProductsScreenProps) => {
  const { category_id } = route.params;
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useProductsByCategoriesInfiniteQuery(category_id);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const { addToWishList } = useWishListStore();

  useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
      const isCloseToBottom =
        contentOffset.y + layoutMeasurement.height >= contentSize.height - 20;

      // console.log("Content Offset Y:", contentOffset.y);
      // console.log("Layout Measurement Height:", layoutMeasurement.height);
      // console.log("Content Size Height:", contentSize.height);
      // console.log("Is Close to Bottom:", isCloseToBottom);

      if (isCloseToBottom && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ErrorState onRetry={handleRefresh} />
      </View>
    );
  }

  const products = data?.pages.flatMap((page) => page.data) ?? [];

  const addItemToWishList = async (data: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    addToWishList({
      //send all data Customly
      product_title: data.product_title,
      product_type: data.product_type,
      product_brand: data.product_brand,
      original_price: data.product_original_price,
      discount_price: data.product_discount_price,
      image_url: data.image_url,
      id: data.product_id, // Ensure id matches the expected format
      quantity: 1,
    });
    Burnt.toast({
      title: "Item added to wishlist",
      preset: "done",
      haptic: "success",
    });
  };

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header
        title="Products"
        leftIcon="back"
        titleLeft
        rightIcon1={"search"}
        rightIcon2={"cart"}
      />

      {products.length !== 0 ? (
        <FlatList
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
            />
          }
          data={products}
          keyExtractor={(item) => item.product_id}
          renderItem={({ item }) => (
            <View
              style={[
                GlobalStyleSheet.col50,
                { marginBottom: 0, paddingHorizontal: 0 },
              ]}>
              <ProductCard
                id={item.product_id}
                title={item.product_title}
                image={item.image_url}
                price={item.product_original_price}
                offer={`${Math.round(
                  ((item.product_original_price - item.product_discount_price) /
                    item.product_original_price) *
                    100
                )}% OFF`}
                color={false}
                hascolor={true}
                brand={item.product_brand}
                discount={item.product_discount_price}
                onPress={() =>
                  navigation.navigate("ProductsDetails", {
                    product_id: item.product_id,
                    product_type: item.product_type,
                  })
                }
                onPress3={() => {
                  //add a toast to show that the item is added to the wishlist in burnt

                  addItemToWishList(item);
                }}
              />
            </View>
          )}
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginVertical: 0,
          }}
          onEndReached={() => {
            if (hasNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={{ padding: 10, alignItems: "center" }}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : null
          }
        />
      ) : (
        <View
          style={[
            GlobalStyleSheet.container,
            {
              padding: 0,
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              top: 20,
            },
          ]}>
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}>
            <View
              style={{
                height: 60,
                width: 60,
                borderRadius: 60,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: COLORS.primaryLight,
                marginBottom: 20,
              }}>
              <Feather color={COLORS.primary} size={24} name="shopping-cart" />
            </View>
            <Text style={{ ...FONTS.h5, color: colors.title, marginBottom: 8 }}>
              No Products in this Category.
            </Text>
            <Text
              style={{
                ...FONTS.fontSm,
                color: colors.text,
                textAlign: "center",
                paddingHorizontal: 40,
                //marginBottom:30,
              }}>
              This category currently has no available products. Please check
              back later or explore other categories.{" "}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: COLORS.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    ...FONTS.fontMedium,
  },
  actionBtn: {
    height: 45,
    width: 45,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    marginLeft: 15,
  },
});

export default CategoryProducts;
