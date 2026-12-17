import { StackActions, useTheme } from "@react-navigation/native";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from "react-native";
import Header from "../../layout/Header";
import { IMAGES } from "../../constants/Images";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import FeatherIcon from "react-native-vector-icons/Feather";
import { COLORS, FONTS } from "../../constants/theme";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { useBuyProductStore, useCartStore } from "../../store/useCart";
import axiosInstance from "../../api/axiosInstance";
import { calculateFinalTotals } from "../../utils/calculatePrice";
import { PriceSummaryCard } from "../../components/Cart/PriceSummaryCard";
import { calculateTotalCartItems } from "../../utils/calcuateTotalCartItems";
// import * as Burnt from "burnt";
// import useUserStore from "../../store/useStore";

type CheckoutScreenProps = StackScreenProps<RootStackParamList, "Checkout">;

const Checkout = ({ navigation, route }: CheckoutScreenProps) => {
  const { type } = route.params;
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const [loading, setLoading] = useState(false);

  // Get data from either useCartStore or useBuyProductStore based on type
  const isBuyProduct = type === "BUYPRODUCT";

  //get the user role from the user store
  // const user = useUserStore((state) => state.user);

  // Common state from stores
  const user_id = isBuyProduct
    ? useBuyProductStore((state) => state.user_id)
    : useCartStore((state) => state.user_id);
  const userAddress = isBuyProduct
    ? useBuyProductStore((state) => state.user_address)
    : useCartStore((state) => state.user_address);
  const payment_method = isBuyProduct
    ? useBuyProductStore((state) => state.payment_method)
    : useCartStore((state) => state.payment_method);
  const setComments = isBuyProduct
    ? useBuyProductStore((state) => state.setComments)
    : useCartStore((state) => state.setComments);
  const comments = isBuyProduct
    ? useBuyProductStore((state) => state.comments)
    : useCartStore((state) => state.comments);

  // Get cart data and clear function from appropriate store
  const cart = isBuyProduct
    ? useBuyProductStore((state) => state.cart)
    : useCartStore((state) => state.cart);
  const clearCart = isBuyProduct
    ? useBuyProductStore((state) => state.clearBuyProduct)
    : useCartStore((state) => state.clearCart);
  const totals = calculateFinalTotals(cart);
  // Debug logs
  useEffect(() => {
  }, [userAddress, payment_method, cart]);

  const checkoutData = [
    {
      image: IMAGES.map,
      title: "Delivery address",
      text: userAddress?.address,
      navigate: "DeliveryAddressCheckout",
    },
    {
      image: IMAGES.card2,
      title: "Payment",
      text: payment_method,
      navigate: "Payment",
    },
  ];

  const handleSubmitOrder = async () => {
        // check if user role is COMPANY, FRANCHISE_PARTNER, ZONAL if yes return a toast like "You are not authorized to place order. "

        // if (user?.role === "COMPANY" || user?.role === "FRANCHISE_PARTNER" || user?.role === "ZONAL") {
        //   Burnt.toast({
        //     title: "You are not authorized to place order. Only Customers can place order. ",
        //     preset: "done",
        //     haptic: "error",
        //   });
        //   return;
        // }


    if (!userAddress) {
      Alert.alert("Error", "Please select a delivery address.");
      return;
    }

    if (!payment_method) {
      Alert.alert("Error", "Please select a payment method.");
      return;
    }

    const orderPayload = {
      user_id: user_id,
      user_address_id: userAddress.user_address_id,
      order_items: cart.map((item: any) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        variant_id: item.variant_id,
        variant_title: item.variant_title,
        variant_value: item.variant_value,
        sub_variant_id: item.sub_variant_id,
        sub_variant_title: item.sub_variant_title,
        sub_variant_value: item.sub_variant_value,
        sub_variant_price: item.sub_variant_price,
        sub_variant_discount: item.sub_variant_discount,
      })),
      payment_method,
      comments,
      coupon_code: "",
    };
    setLoading(true);

    try {
      const response = await axiosInstance.post("/orders", orderPayload);
      if (response.data.success) {
        Alert.alert("Success", "Your order has been placed!");
        clearCart();
        // navigation.dispatch(StackActions.replace("Myorder"));
        navigation.navigate("Myorder");
      } else {
        Alert.alert("Error", response.data.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Order submission failed:", error);
      Alert.alert("Oops!", "Kindly check your internet connection and please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="Checkout" leftIcon="back" titleLeft />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              paddingTop: 10,
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
              marginTop: 15,
            },
          ]}
        >
          {checkoutData.map((data: any, index) => {
            return (
              <TouchableOpacity
                onPress={() =>
                  // navigation.dispatch(
                  //   StackActions.replace(data.navigate, {
                  //     type: type,
                  //     user_id: user_id,
                  //   })
                  // )
                  navigation.navigate(data.navigate, {
                    type: type,
                    user_id: user_id,
                  })
                }
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottomWidth: 1,
                  marginHorizontal: -15,
                  paddingHorizontal: 15,
                  borderBottomColor: COLORS.primaryLight,
                  paddingBottom: 10,
                  marginTop: 10,
                }}
                key={index}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    flex: 1,
                  }}
                >
                  <View
                    style={{
                      height: 40,
                      width: 40,
                      borderWidth: 1,
                      borderColor: COLORS.primaryLight,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Image
                      style={{
                        height: 20,
                        width: 20,
                        tintColor: COLORS.primary,
                        resizeMode: "contain",
                      }}
                      source={data.image}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        ...FONTS.fontMedium,
                        fontSize: 16,
                        color: colors.title,
                      }}
                    >
                      {data.title}
                    </Text>
                    <Text
                      style={{
                        ...FONTS.fontRegular,
                        fontSize: 14,
                        color: colors.text,
                      }}
                    >
                      {data.text}
                    </Text>
                  </View>
                </View>
                <FeatherIcon
                  size={22}
                  color={colors.title}
                  name={"chevron-right"}
                />
              </TouchableOpacity>
            );
          })}
          <View style={{ marginTop: 20 }}>
            <Text
              style={{
                ...FONTS.fontRegular,
                fontSize: 15,
                color: colors.title,
              }}
            >
              Additional Notes:
            </Text>
            <TextInput
              onChangeText={(text) => setComments(text)}
              style={{
                ...FONTS.fontRegular,
                fontSize: 15,
                color: colors.title,
                borderBottomWidth: 2,
                borderBottomColor: COLORS.primaryLight,
                paddingBottom: 50,
              }}
              placeholder="Write Here"
              multiline
              placeholderTextColor={colors.text}
            />
          </View>
        </View>

        <View style={[GlobalStyleSheet.container, { padding: 15 }]}>
          <PriceSummaryCard
            totalItems={totals.itemCount}
            totalMRP={totals.originalPrice}
            discount={totals.savings}
            finalAmount={totals.finalPrice}
            deliveryCharge={totals.deliveryCharge}
            isFreeDelivery={totals.isFreeDelivery}
            colors={colors}
            showDelivery={true}
          />
        </View>
      </ScrollView>
      <View
        style={[
          GlobalStyleSheet.container,
          { paddingHorizontal: 0, paddingBottom: 0 },
        ]}
      >
        <View
          style={{
            paddingHorizontal: 15,
            paddingVertical: 15,
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          }}
        >
          <TouchableOpacity
            style={{
              backgroundColor: loading ? COLORS.lightGray : COLORS.secondary,
              padding: 15,
              borderRadius: 5,
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={handleSubmitOrder}
            disabled={loading}
          >
            {loading ? (
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "center",
                  alignContent: "center",
                  gap: 5,
                }}
              >
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text
                  style={{
                    color: COLORS.title,
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  Please Wait
                </Text>
              </View>
            ) : (
              <Text
                style={{
                  color: COLORS.title,
                  fontSize: 16,
                  fontWeight: "bold",
                }}
              >
                Submit Order
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Checkout;
