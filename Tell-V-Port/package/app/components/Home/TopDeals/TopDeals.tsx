// TopDeals.tsx
import React from "react";
import { View, Text, ScrollView, Image, StyleSheet } from "react-native";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";
import { IMAGES } from "../../../constants/Images";
import { FONTS, SIZES, COLORS } from "../../../constants/theme";
import StopWatch from "../../StopWatch";
import { useTheme } from "@react-navigation/native";
import useWishListStore from "../../../store/useWishList";
import ProductCard from "../../Products/ProductCard";
import { useCheckNetwork } from "../../../hooks/useCheckNetwork";
import * as Burnt from "burnt";
const TopDeals = ({ deal, navigation }: any) => {
  const theme = useTheme();
  const { colors } = theme;
  const { addToWishList } = useWishListStore();

  const addItemToWishList = async (data: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    addToWishList({
      //send all data Customly
      product_title: data.product_title,
      product_brand: data.product_brand,
      product_type: data.product_type,
      original_price: data.original_price,
      discount_price: data.discount_price,
      image_url: data.image_url,
      id: data.product_id, // Ensure id matches the expected format
      quantity: 1
    });
    Burnt.toast({
      title: "Item added to wishlist",
      preset: "done",
      haptic: "success",
    });
  };

  const handleProductPress = async (product: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    navigation.navigate("ProductsDetails", {
      product_id: product.product_id,
      product_type: product.product_type,
    });
  };
  return (
    <>
      <View style={[GlobalStyleSheet.container, { paddingHorizontal: 20, backgroundColor: colors.card }]}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: COLORS.title }]}>
              Combo Products
            </Text>
            <View style={styles.timerContainer}>
              <Text style={styles.offerText}>Offer Ends in</Text>
              <StopWatch />
            </View>
          </View>
          <Image style={styles.adImage} source={IMAGES.adsnew} />
        </View>
      </View>
      <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.dealsContainer}>
            {deal.map((data: any, index: any) => (
              <View
                key={index}
                style={[styles.dealCard, {
                  width: SIZES.width > SIZES.container ? SIZES.container / 3 : SIZES.width / 2.3,
                }]}>
                <ProductCard
                  id={data.product_id}
                  image={data.image_url}
                  title={data.product_title}
                  price={data.original_price}
                  discount={data.discount_price}
                  offer={`${Math.round(
                    ((data.original_price - data.discount_price) / data.original_price) * 100
                  )}% OFF`}
                  brand={data.product_brand}
                  color={false}
                  hascolor={true}
                  onPress={() => handleProductPress(data)}
                  onPress3={() => {
                    //add a toast to show that the item is added to the wishlist in burnt

                    addItemToWishList(data);
                  }}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    ...FONTS.fontMedium,
    fontSize: 18,
    marginBottom: 5,
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  offerText: {
    ...FONTS.fontMedium,
    fontSize: 14,
    color: "#BF0A30",
  },
  adImage: {
    resizeMode: "contain",
    height: 65,
    width: 115,
  },
  dealsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dealCard: {
    marginBottom: 0,
  },
});

export default TopDeals;