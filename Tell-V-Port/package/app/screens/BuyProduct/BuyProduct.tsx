import { StackActions, useTheme } from "@react-navigation/native";
import React from "react";
import { View, Text, ScrollView, Image } from "react-native";
import Header from "../../layout/Header";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { IMAGES } from "../../constants/Images";
import { COLORS, FONTS } from "../../constants/theme";
import Cardstyle2 from "../../components/Card/Cardstyle2";
import Button from "../../components/Button/Button";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { Feather } from "@expo/vector-icons";
// import {useCartStore} from "../../store/useCart";
import { useBuyProductStore } from "../../store/useCart";
import MyCartCard from "../../components/Cart/MyCartCard";
import useUserStore from "../../store/useStore";
import { PriceSummaryCard } from "../../components/Cart/PriceSummaryCard";
import { calculateCartTotals } from "../../utils/calculatePrice";
import { calculateTotalBuyProductItems } from "../../utils/calcuateTotalCartItems";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";

type BuyProductScreenProps = StackScreenProps<RootStackParamList, "BuyProduct">;

const BuyProduct = ({ navigation }: BuyProductScreenProps) => {
  const user = useUserStore((state) => state.user);
  const cart = useBuyProductStore((state) => state.cart);
  const totals = calculateCartTotals(cart);

  const calculateTotalSavings = (cartItems: any) => {
    return cartItems.reduce((totalSavings: any, item: any) => {
      const itemSavings =
        (item.product_original_price - item.product_discount_price) *
        item.quantity;
      return totalSavings + itemSavings;
    }, 0);
  };

  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header
        title="Buy Product"
        leftIcon="back"
        titleLeft
        righttitle={`${
          calculateTotalBuyProductItems() > 1
            ? `${calculateTotalBuyProductItems()} items`
            : `${calculateTotalBuyProductItems()} item`
        } `}
      />
      {calculateTotalBuyProductItems() > 0 ? (
        <View
          style={[
            GlobalStyleSheet.container,
            {
              paddingHorizontal: 15,
              backgroundColor: theme.dark
                ? "rgba(255,255,258,.1)"
                : colors.card,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 4,
              },
              shadowOpacity: 0.35,
              shadowRadius: 6.27,
              elevation: 5,
            },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.card },
                  ]}
                >
                  1
                </Text>
              </View>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 13, color: colors.title },
                ]}
              >
                Choose
              </Text>
            </View>
            <View
              style={{
                height: 2,
                flex: 1,
                backgroundColor: colors.title,
                opacity: 0.1,
                marginHorizontal: 10,
              }}
            />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primaryLight,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.title },
                  ]}
                >
                  2
                </Text>
              </View>
              <Text
                style={[FONTS.fontMedium, { fontSize: 13, color: colors.text }]}
              >
                Address
              </Text>
            </View>
            <View
              style={{
                height: 2,
                flex: 1,
                backgroundColor: colors.title,
                opacity: 0.1,
                marginHorizontal: 10,
              }}
            />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primaryLight,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.title },
                  ]}
                >
                  3
                </Text>
              </View>
              <Text
                style={[FONTS.fontMedium, { fontSize: 13, color: colors.text }]}
              >
                payment
              </Text>
            </View>
          </View>
        </View>
      ) : null}
      {calculateTotalBuyProductItems() > 0 ? (
        <>
          {/* Price Summary Card */}
          <View style={[GlobalStyleSheet.container, { padding: 15 }]}>
            <PriceSummaryCard
              totalItems={totals.itemCount}
              totalMRP={totals.originalPrice}
              discount={totals.savings}
              finalAmount={totals.finalPrice}
              colors={colors}
            />
          </View>
        </>
      ) : // <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
      //   <View
      //     style={{
      //       height: 45,
      //       backgroundColor: "#87E8FF",
      //       marginVertical: 15,
      //       flexDirection: "row",
      //       alignItems: "center",
      //       width: "100%",
      //       justifyContent: "space-between",
      //       paddingLeft: 15,
      //     }}>
      //     <View>
      //       <Text
      //         style={[
      //           FONTS.fontRegular,
      //           { fontSize: 15, color: COLORS.title },
      //         ]}>
      //         You're saving
      //         <Text style={[FONTS.fontSemiBold, { color: "#07A3C5" }]}>
      //           {" "}
      //           ₹{calculateTotalSavings(cart)}{" "}
      //         </Text>
      //         on this time
      //       </Text>
      //     </View>
      //     <View>
      //       <Image
      //         style={{ height: 45, resizeMode: "contain", marginRight: -35 }}
      //         source={IMAGES.background}
      //       />
      //       <Image
      //         style={{
      //           position: "absolute",
      //           height: 28,
      //           width: 28,
      //           top: 10,
      //           right: 15,
      //         }}
      //         source={IMAGES.gift}
      //       />
      //     </View>
      //   </View>
      // </View>
      null}
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
          {cart.map((data: any, index: any) => {
            return (
              <View key={index} style={{ marginBottom: 10 }}>
                <MyCartCard
                  product_id={data.product_id}
                  current_quantity={data.quantity}
                  title={data.product_title}
                  price={data.product_discount_price}
                  discount={data.product_original_price}
                  delevery={data.delevery}
                  image={data.images[0].image_url}
                  offer={`${Math.round(
                    ((data.product_original_price -
                      data.product_discount_price) /
                      data.product_original_price) *
                      100
                  )}% OFF`}
                  brand={data.product_brand}
                  refund_policy={data.refund_policy}
                  onPress={() =>
                    navigation.navigate("ProductsDetails", {
                      product_id: data.product_id,
                      product_type: data.product_type,
                    })
                  }
                  type="BUYPRODUCT"
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
      {calculateTotalBuyProductItems() > 0 && (
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
            },
          ]}
        >
          <Button
            title="Proceed to Buy"
            color={COLORS.secondary}
            text={COLORS.title}
            onPress={async () => {
              const checkNetworkConnection = useCheckNetwork();
              if (!(await checkNetworkConnection())) return;
              if (user?.user_id) {
                // Navigate to DeliveryAddress if user is logged in
                // navigation.dispatch(
                //   StackActions.replace("DeliveryAddress", {
                //     user_id: user.user_id,
                //     type: "BUYPRODUCT",
                //   })
                // );
                navigation.navigate("DeliveryAddress", {
                  user_id: user.user_id,
                  type: "BUYPRODUCT",
                });
              } else {
                // Navigate to SignIn if user is not logged in
                navigation.navigate("SingIn");
              }
            }}
          />
        </View>
      )}
    </View>
  );
};

export default BuyProduct;
