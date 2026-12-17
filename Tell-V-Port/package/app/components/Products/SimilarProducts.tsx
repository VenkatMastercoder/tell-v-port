import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { View, Text } from "react-native";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { COLORS, FONTS, SIZES } from "../../constants/theme";
import { ScrollView } from "react-native-gesture-handler";
import { useDispatch } from "react-redux";
import { addTowishList } from "../../redux/reducer/wishListReducer";
import ProductCard from "./ProductCard";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
import * as Burnt from "burnt";
const SimilarProducts = ({ navigation, products }: any) => {
  const [Select, setSelect] = useState(products[0]);

  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const dispatch = useDispatch();

  const addItemToWishList = async (data: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    dispatch(addTowishList(data));
    Burnt.toast({
      title: "Item added to wishlist",
      preset: "done",
      haptic: "success",
    });
  };

  return (
    <>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            paddingHorizontal: 15,
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.primaryLight,
            paddingVertical: 15,
            marginTop: -5,
          },
        ]}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
          <Text
            style={[FONTS.fontMedium, { fontSize: 18, color: colors.title }]}>
            Similar Products
          </Text>
        </View>
      </View>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            padding: 0,
            borderBottomWidth: 1,
            borderBlockColor: COLORS.primaryLight,
          },
        ]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}>
            {products.map((data: any, index: any) => {
              return (
                <View
                  style={[
                    {
                      marginBottom: 0,
                      width:
                        SIZES.width > SIZES.container
                          ? SIZES.container / 3
                          : SIZES.width / 2.3,
                    },
                  ]}
                  key={index}>
                  <ProductCard
                    title={data.title}
                    image={data.image}
                    price={data.price}
                    offer={data.offer}
                    color={data.color}
                    brand={data.brand}
                    discount={data.discount}
                    id={data.id}
                    onPress3={() => addItemToWishList(data)}
                    onPress={() => navigation.navigate("ProductsDetails")}
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default SimilarProducts;