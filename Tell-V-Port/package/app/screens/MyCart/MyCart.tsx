import { StackActions, useTheme } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, Image, StyleSheet } from "react-native";
import Header from "../../layout/Header";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { IMAGES } from "../../constants/Images";
import { COLORS, FONTS } from "../../constants/theme";
import Cardstyle2 from "../../components/Card/Cardstyle2";
import Button from "../../components/Button/Button";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { Feather } from "@expo/vector-icons";
import { useCartStore } from "../../store/useCart";
import MyCartCard from "../../components/Cart/MyCartCard";
import useUserStore from "../../store/useStore";
import { PriceSummaryCard } from "../../components/Cart/PriceSummaryCard";
import { calculateCartTotals } from "../../utils/calculatePrice";
import { calculateTotalCartItems } from "../../utils/calcuateTotalCartItems";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";
import * as Network from "expo-network";
import ErrorState from "../../components/ErrorState/ErrorState";

type MyCartScreenProps = StackScreenProps<RootStackParamList, "MyCart">;

const MyCart = ({ navigation }: MyCartScreenProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const user = useUserStore((state) => state.user);
  const cart = useCartStore((state) => state.cart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const checkNetworkConnection = useCheckNetwork();

  const [showAlert, setShowAlert] = useState(false);
  const [isConnected, setIsConnected] = useState(null);
  const [refershNet, setRefershNet] = useState(false);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const networkState: any = await Network.getNetworkStateAsync();
        setIsConnected(networkState.isConnected);
        if (networkState.isInternetReachable === false) {
          setShowAlert(true);
        } else {
          setShowAlert(false);
        }
      } catch (error) {
        console.error("Error checking network status:", error);
        setShowAlert(true);
      }
    };
    checkConnection();
  }, [refershNet]);

  const totals = calculateCartTotals(cart);
  const totalItems = calculateTotalCartItems();


  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header
        title="Shopping Cart"
        leftIcon="back"
        titleLeft
        righttitle={
          showAlert ? "" : totalItems > 1 ? `${totalItems} items` : `${totalItems} item`
        }
      />

     {showAlert ? (
        <ErrorState onRetry={() => setRefershNet(!refershNet)} />
      ) : (
        <>
          {totalItems > 0 ? (
            <View
              style={[
                GlobalStyleSheet.container,
                {
                  paddingHorizontal: 15,
            backgroundColor: theme.dark ? "rgba(255,255,258,.1)" : colors.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 6.27,
            elevation: 5,
          }]}>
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
                    { fontSize: 13, color: COLORS.title },
                  ]}
                >
                  Choose
                </Text>
              </View>
              <View
                style={{
                  height: 2,
                  flex: 1,
                  backgroundColor: COLORS.title,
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
                  backgroundColor: COLORS.title,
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

        {totalItems > 0 ? (
          <View style={[GlobalStyleSheet.container, { padding: 15 }]}>
            <PriceSummaryCard
              totalItems={totals.itemCount}
              totalMRP={totals.originalPrice}
              discount={totals.savings}
              finalAmount={totals.finalPrice}
              colors={colors}
            />
          </View>
        ) : null}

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
                    onPress4={async () => {
                      const checkNetworkConnection = useCheckNetwork();
                      if (!(await checkNetworkConnection())) return;
                      removeFromCart(data.product_id)
                    }}
                    type="CART"
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>

        {totalItems > 0 ? (
          <View style={[GlobalStyleSheet.container, {
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          }]}>
            <Button
              title="Proceed to Buy"
              color={COLORS.secondary}
              text={COLORS.title}
              onPress={async () => {
                const isNetworkAvailable = await checkNetworkConnection();
                if (!isNetworkAvailable) return;
                if (user?.user_id) {
                  // navigation.dispatch(
                  //   StackActions.replace("DeliveryAddress", {
                  //     user_id: user.user_id,
                  //     type: "CART",
                  //   })
                  // );
                  navigation.navigate("DeliveryAddress", {
                    user_id: user.user_id,
                    type: "CART",
                  });
                } else {
                  navigation.navigate("SingIn");
                }
              }}
            />
          </View>
        ) : (
          <View style={[GlobalStyleSheet.container, {
            padding: 0,
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            top: 20,
          }]}>
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  height: 60,
                  width: 60,
                  borderRadius: 60,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: COLORS.primaryLight,
                  marginBottom: 20,
                }}
              >
                <Feather color={COLORS.primary} size={24} name="shopping-cart" />
              </View>
              <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 8 }}>
                Your shopping cart is Empty!
              </Text>
              <Text
                style={{
                  ...FONTS.fontSm,
                  color: colors.text,
                  textAlign: "center",
                  paddingHorizontal: 40,
                  //marginBottom:30,
                }}
              >
                Add Product to you favourite and shop now.
              </Text>
            </View>
          </View>
        )}
      </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    fontSize: 14,
    color: COLORS.text,
  },
  priceValue: {
    fontSize: 14,
    color: COLORS.title,
  },
  savingsBanner: {
    height: 45,
    backgroundColor: "#87E8FF",
    marginVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    justifyContent: "space-between",
    paddingLeft: 15,
  },
  savingsImageContainer: {
    position: "relative",
  },
  backgroundImage: {
    height: 45,
    resizeMode: "contain",
    marginRight: -35,
  },
  giftIcon: {
    position: "absolute",
    height: 28,
    width: 28,
    top: 10,
    right: 15,
  },
});

export default MyCart;
