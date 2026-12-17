import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import { IMAGES } from "../../constants/Images";
import Header from "../../layout/Header";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { Feather, FontAwesome } from "@expo/vector-icons";
import Button from "../../components/Button/Button";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { useCartStore } from "../../store/useCart";
import { useAddresses, useDeleteAddress } from "../../api/address/mutation";
import useUserStore from "../../store/useStore";
import { RefreshControl } from "react-native";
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

type SavedAddressScreenProps = StackScreenProps<
  RootStackParamList,
  "SavedAddress"
>;

const SavedAddress = ({ navigation }: SavedAddressScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const user = useUserStore((state) => state.user);

  const setUserAddress = useCartStore((state) => state.setUserAddress);
  const setUserId = useCartStore((state) => state.setUserId);

  const [isChecked, setIsChecked] = useState<Address | null>(null);

  const {
    data: addresses = [],
    isLoading,
    isError,
    refetch,
  } = useAddresses(user?.user_id!);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { mutate: deleteAddress } = useDeleteAddress(user?.user_id!);

  useEffect(() => {
    if (addresses.length > 0) {
      setIsChecked(
        addresses.find((address: Address) => address.is_default_address) || null
      );
    }
  }, [addresses]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ErrorState />
      </View>
    );
  }

  const handleRefresh = () => {
    setIsRefreshing(true);
    refetch().finally(() => setIsRefreshing(false));
  };

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="Saved Delivery Address" leftIcon="back" titleLeft />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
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
          ]}>
          {addresses.map((data: Address, index: any) => (
            <View
              key={`${data.user_address_id}-${index}`} // Add unique key here
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottomWidth: 1,
                borderBottomColor: COLORS.primaryLight,
                paddingBottom: 10,
                marginTop: 10,
              }}>
              <TouchableOpacity
                onPress={() => setIsChecked(data)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  flex: 1,
                }}>
                <View
                  style={{
                    height: 40,
                    width: 40,
                    borderWidth: 1,
                    borderColor: COLORS.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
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
                    }}>
                    {data.address_type || "Address"}
                  </Text>
                  <Text
                    style={{
                      ...FONTS.fontRegular,
                      fontSize: 14,
                      color: colors.text,
                    }}>
                    {`${data.billing_address}, ${data.billing_city}, ${data.billing_state} - ${data.billing_pincode}`}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                // onPress={() =>
                //   Alert.alert(
                //     "Delete Address",
                //     "Are you sure you want to delete this address?",
                //     [
                //       { text: "Cancel", style: "cancel" },
                //       {
                //         text: "OK",
                //         onPress: () => deleteAddress(data.user_address_id),
                //       },
                //     ]
                //   )
                // }
                onPress={() =>
                  navigation.navigate("AddDeliveryAddress", {
                    type: "NEW",
                    data: data,
                    productOrderType: "",
                  })
                }
                style={{ marginLeft: 10, marginTop: 5 }}>
                <FontAwesome name="edit" size={22} color={COLORS.gray} />
              </TouchableOpacity>

              {/* Delete Icon */}
              <TouchableOpacity
                // onPress={() =>
                //   Alert.alert(
                //     "Delete Address",
                //     "Are you sure you want to delete this address?",
                //     [
                //       { text: "Cancel", style: "cancel" },
                //       {
                //         text: "OK",
                //         onPress: () => deleteAddress(data.user_address_id),
                //       },
                //     ]
                //   )
                // }
                onPress={() => deleteAddress(data.user_address_id)}
                style={{ marginLeft: 10 }}>
                <Feather name="trash-2" size={22} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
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
                type: "NEW",
                data: "",
                productOrderType: "",
              })
            }>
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
                }}>
                Add Address
              </Text>
            </View>
            <Feather size={22} color={colors.title} name={"chevron-right"} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default SavedAddress;
