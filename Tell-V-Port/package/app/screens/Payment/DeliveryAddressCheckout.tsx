import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { StackActions, useTheme } from "@react-navigation/native";
import { IMAGES } from "../../constants/Images";
import Header from "../../layout/Header";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { Feather } from "@expo/vector-icons";
import Button from "../../components/Button/Button";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { useBuyProductStore, useCartStore } from "../../store/useCart";
import { useAddresses } from "../../api/address/mutation";
import ErrorState from "../../components/ErrorState/ErrorState";

interface Address {
  user_address_id: string;
  billing_customer_name: string;
  billing_last_name: string;
  billing_address: string;
  billing_address_2?: string;
  billing_city: string;
  billing_pincode: string;
  billing_state: string;
  billing_country: string;
  billing_email: string;
  billing_phone: string;
  address_type: string;
  is_default_address: boolean;
}

type DeliveryAddressCheckoutScreenProps = StackScreenProps<
  RootStackParamList,
  "DeliveryAddressCheckout"
>;

const DeliveryAddressCheckout = ({ route, navigation }: DeliveryAddressCheckoutScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const { user_id, type } = route.params;

  const setCartUserAddress = useCartStore((state) => state.setUserAddress);
  const setCartUserId = useCartStore((state) => state.setUserId);

  const setBuyProductUserAddress = useBuyProductStore(
    (state) => state.setUserAddress
  );
  const setBuyProductUserId = useBuyProductStore((state) => state.setUserId);

  const [isChecked, setIsChecked] = useState<Address | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: addresses = [],
    isLoading,
    isError,
    refetch,
  } = useAddresses(user_id);

  useEffect(() => {
    if (addresses.length > 0) {
      setIsChecked(
        addresses.find((address: Address) => address.is_default_address) || null
      );
    }
  }, [addresses]);

  const handleContinue = () => {
    if (!isChecked || !user_id) {
      Alert.alert(
        "Required Information",
        "Please select a delivery address to continue",
        [{ text: "OK" }]
      );
      return;
    }

    if (type === "BUYPRODUCT") {
      setBuyProductUserAddress({
        user_address_id: isChecked.user_address_id,
        address: `${isChecked.billing_address}, ${isChecked.billing_city}, ${isChecked.billing_state} - ${isChecked.billing_pincode}`,
      });
      setBuyProductUserId(user_id);
    } else {
      setCartUserAddress({
        user_address_id: isChecked.user_address_id,
        address: `${isChecked.billing_address}, ${isChecked.billing_city}, ${isChecked.billing_state} - ${isChecked.billing_pincode}`,
      });
      setCartUserId(user_id);
    }
    // navigation.dispatch(StackActions.replace("Checkout", {
    //   type: type as string,
    // }));
    navigation.navigate("Checkout", {
      type: type as string,
    });
  };

  const handleRefresh = () => {
    refetch().finally(() => setIsRefreshing(false));
  };

  if (isLoading) {
    return (

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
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

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header
        title="Delivery Address"
        leftIcon="back"
        titleLeft
        righttitle={
          addresses.length > 1
            ? `${addresses.length} options`
            : `${addresses.length} option`
        }
        titleRight
      />
      <View
        style={[
          GlobalStyleSheet.container,
          {
            paddingHorizontal: 15,
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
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
          <StepIndicator step={1} label="Choose" active />
          <StepLine active />
          <StepIndicator step={2} label="Address" active />
          <StepLine />
          <StepIndicator step={3} label="Payment" />
        </View>
      </View>

      <ScrollView
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}

      contentContainerStyle={{ flexGrow: 1 }}>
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
          {addresses.map((data: Address) => (
            <TouchableOpacity
              key={data.user_address_id}
              onPress={() => setIsChecked(data)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingBottom: 10,
                marginTop: 10,
              }}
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
                    source={
                      data.address_type === "HOME"
                        ? IMAGES.Home4
                        : data.address_type === "SHOP"
                        ? IMAGES.shop
                        : data.address_type === "OFFICE"
                        ? IMAGES.map
                        : IMAGES.Home4
                    }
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
                    {data.address_type || "Address"}
                  </Text>
                  <Text
                    style={{
                      ...FONTS.fontRegular,
                      fontSize: 14,
                      color: colors.text,
                    }}
                  >
                    {`${data.billing_address}, ${data.billing_city}, ${data.billing_state} - ${data.billing_pincode}`}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  {
                    backgroundColor: COLORS.primaryLight,
                    width: 24,
                    height: 24,
                    borderRadius: 50,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                  isChecked?.user_address_id === data.user_address_id && {
                    backgroundColor: COLORS.primary,
                  },
                ]}
              >
                <View
                  style={[
                    {
                      width: 14,
                      height: 14,
                      backgroundColor: theme.dark
                        ? colors.background
                        : COLORS.card,
                      borderRadius: 50,
                    },
                    isChecked?.user_address_id === data.user_address_id && {
                      backgroundColor: COLORS.card,
                    },
                  ]}
                ></View>
              </View>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={{
              height: 48,
              width: "100%",
              backgroundColor: theme.dark
                ? colors.background
                : COLORS.primaryLight,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 10,
              marginTop: 30,
            }}
            onPress={() =>
              navigation.navigate("AddDeliveryAddress", {
                type: "",
                data: "",
                productOrderType: type as string,
              })
            }
          >
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Image
                style={{
                  height: 20,
                  width: 20,
                  resizeMode: "contain",
                  tintColor: COLORS.primary,
                }}
                source={IMAGES.plus}
              />
              <Text
                style={{
                  ...FONTS.fontMedium,
                  fontSize: 14,
                  color: colors.title,
                }}
              >
                Add Address
              </Text>
            </View>
            <Feather size={22} color={colors.title} name={"chevron-right"} />
          </TouchableOpacity>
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
            height: 88,
            width: "100%",
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            justifyContent: "center",
            paddingHorizontal: 15,
            shadowColor: "#000",
            shadowOffset: { width: 2, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 5,
          }}
        >
          <Button
            title="Continue"
            color={COLORS.secondary}
            text={COLORS.title}
            onPress={handleContinue}
          />
        </View>
      </View>
    </View>
  );
};

const StepIndicator: React.FC<{
  step: number;
  label: string;
  active?: boolean;
}> = ({ step, label, active = false }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
    <View
      style={{
        height: 18,
        width: 18,
        borderRadius: 30,
        backgroundColor: active ? COLORS.primary : COLORS.primaryLight,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={[
          FONTS.fontMedium,
          { fontSize: 10, color: active ? COLORS.card : COLORS.title },
        ]}
      >
        {step}
      </Text>
    </View>
    <Text
      style={[
        FONTS.fontMedium,
        { fontSize: 13, color: active ? COLORS.title : COLORS.text },
      ]}
    >
      {label}
    </Text>
  </View>
);

const StepLine: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View
    style={{
      height: 2,
      flex: 1,
      backgroundColor: active ? COLORS.primary : COLORS.title,
      opacity: active ? 1 : 0.1,
      marginHorizontal: 10,
    }}
  />
);

export default DeliveryAddressCheckout;
