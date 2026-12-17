import React, { useCallback, memo } from "react";
import {
  Text,
  View,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
  FlatList,
} from "react-native";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";
import { addTowishList } from "../../../redux/reducer/wishListReducer";
import { useDispatch } from "react-redux";
import { useProductsInfiniteQuery } from "../../../api/product/mututation";
import ProductCard from "../../Products/ProductCard";
import useWishListStore from "../../../store/useWishList";
import { useCheckNetwork } from "../../../hooks/useCheckNetwork";
import * as Burnt from 'burnt';
import ErrorState from "../../ErrorState/ErrorState";
import { COLORS } from "../../../constants/theme";
const MemoizedProductCard = memo(ProductCard);

const Products = ({ navigation }: any) => {
  const dispatch = useDispatch();

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useProductsInfiniteQuery();

  const { addToWishList } = useWishListStore();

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

  const handleScroll = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
      const isCloseToBottom =
        contentOffset.y + layoutMeasurement.height >= contentSize.height - 20;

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
      <ErrorState
      onRetry={async () => {
        await refetch();
      }}
    />
    );
  }

  const handleProductPress = async (product: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    navigation.navigate("ProductsDetails", {
      product_id: product.product_id,
      product_type: product.product_type,
    });
  };

  const products = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.product_id}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={6}
        renderItem={({ item }) => (
          <View
            style={[
              GlobalStyleSheet.col50,
              { marginBottom: 0, paddingHorizontal: 0 },
            ]}>
            <MemoizedProductCard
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
              onPress={() => handleProductPress(item)}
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
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={{ padding: 10, alignItems: "center" }}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null
        }
      />
    </View>
  );
};

export default memo(Products);
