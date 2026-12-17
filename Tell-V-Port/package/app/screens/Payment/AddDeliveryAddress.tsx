import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Header from "../../layout/Header";
import { ScrollView } from "react-native-gesture-handler";
import { COLORS, FONTS } from "../../constants/theme";
import Input from "../../components/Input/Input";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Button from "../../components/Button/Button";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { useAddressSubmission } from "../../api/address/mutation";
import useUserStore from "../../store/useStore";

type AddDeliveryAddressScreenProps = StackScreenProps<
  RootStackParamList,
  "AddDeliveryAddress"
>;

export const addressSchema = z.object({
  user_address_id: z.string().optional(),
  billing_customer_name: z.string().min(1, "First name is required"),
  billing_last_name: z.string().min(1, "Last name is required"),
  billing_email: z.string().email("Invalid email address"),
  billing_address: z.string().min(1, "Address is required"),
  billing_address_2: z.string().optional(),
  billing_city: z.string().min(1, "City is required"),
  billing_pincode: z
    .string()
    .regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  billing_state: z.string().min(1, "State is required"),
  billing_country: z.string().min(1, "Country is required"),
  billing_phone: z
    .string()
    .regex(/^\d+$/, "Phone number must contain digits only")
    .length(10, "Phone number must be exactly 10 digits"),
  address_type: z.enum(["HOME", "SHOP", "OFFICE"]).default("HOME"),
  is_default_address: z.boolean().default(false),
});

const AddDeliveryAddress = ({
  route,
  navigation,
}: AddDeliveryAddressScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const productSizes = ["HOME", "SHOP", "OFFICE"];

  const user = useUserStore((state) => state.user);

  const [isFocused, setisFocused] = useState(false);

  const { type, data, productOrderType } = route.params;
  const [activeSize, setActiveSize] = useState(data.address_type || "HOME");
  const { mutate: submitAddress, isPending } = useAddressSubmission(
    navigation,
    user?.user_id!,
    type,
    productOrderType
  );

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      user_address_id: data.user_address_id || "",
      billing_customer_name: data?.billing_customer_name || "",
      billing_last_name: data?.billing_last_name || "",
      billing_address: data?.billing_address || "",
      billing_address_2: data?.billing_address_2 || "",
      billing_city: data?.billing_city || "",
      billing_pincode: data?.billing_pincode || "",
      billing_state: data?.billing_state || "",
      billing_country: data?.billing_country || "India",
      billing_email: data?.billing_email || "",
      billing_phone: data?.billing_phone || "",
      address_type: data?.address_type || "HOME", // Set a valid default
      is_default_address: false, // Set proper boolean value
    },
  });

  const onSubmit = handleSubmit((data) => {
    // Set the address type based on the activeSize
    const formData = {
      ...data,
      address_type: activeSize.toUpperCase() as "HOME" | "SHOP" | "OFFICE",
      is_default_address: false, // Later might want to add a checkbox for this
    };

    submitAddress(formData);
  });

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      {/* Header Starting */}
      <Header title="Add Delivery Address" leftIcon="back" titleRight />
      {type === "NEW" ? null : (
        <View
          style={[
            GlobalStyleSheet.container,
            {
              paddingHorizontal: 15,
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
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
          ]}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.card },
                  ]}>
                  1
                </Text>
              </View>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 13, color: colors.title },
                ]}>
                Choose
              </Text>
            </View>
            <View
              style={{
                height: 2,
                flex: 1,
                backgroundColor: COLORS.primary,
                marginHorizontal: 10,
              }}
            />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.card },
                  ]}>
                  2
                </Text>
              </View>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 13, color: colors.title },
                ]}>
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
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <View
                style={{
                  height: 18,
                  width: 18,
                  borderRadius: 30,
                  backgroundColor: COLORS.primaryLight,
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                <Text
                  style={[
                    FONTS.fontMedium,
                    { fontSize: 10, color: COLORS.title },
                  ]}>
                  3
                </Text>
              </View>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 13, color: colors.text },
                ]}>
                payment
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Header Ending */}
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
              marginTop: 15,
            },
          ]}>
          <Text
            style={{
              ...FONTS.fontMedium,
              fontSize: 18,
              color: colors.title,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              marginHorizontal: -15,
              paddingHorizontal: 15,
              paddingBottom: 15,
            }}>
            Contact Details
          </Text>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              First Name
            </Text>
            <Controller
              control={control}
              name="billing_customer_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your first name"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_customer_name", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_customer_name && (
              <Text style={{ color: "red" }}>
                {errors?.billing_customer_name?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Last Name
            </Text>
            <Controller
              control={control}
              name="billing_last_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your last name"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_last_name", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_last_name && (
              <Text style={{ color: "red" }}>
                {errors?.billing_last_name?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Email Address
            </Text>
            <Controller
              control={control}
              name="billing_email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your email address"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_email", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_email && (
              <Text style={{ color: "red" }}>
                {errors?.billing_email?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Enter your phone number
            </Text>
            <Controller
              control={control}
              name="billing_phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your 10-digit phone number"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_phone", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_phone && (
              <Text style={{ color: "red" }}>
                {errors?.billing_phone?.message!.toString() || ""}
              </Text>
            )}
          </View>
        </View>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
              marginTop: 15,
            },
          ]}>
          <Text
            style={{
              ...FONTS.fontMedium,
              fontSize: 18,
              color: colors.title,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              marginHorizontal: -15,
              paddingHorizontal: 15,
              paddingBottom: 15,
            }}>
            Address Details
          </Text>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Enter your address{" "}
            </Text>
            <Controller
              control={control}
              name=""
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your street address"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_address", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_address && (
              <Text style={{ color: "red" }}>
                {errors?.billing_address?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Address
            </Text>
            <Controller
              control={control}
              name="billing_address_2"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter apartment, suite, etc."
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_address_2", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_address_2 && (
              <Text style={{ color: "red" }}>
                {errors?.billing_address_2?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              City
            </Text>
            <Controller
              control={control}
              name="billing_city"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your city"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_city", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_city && (
              <Text style={{ color: "red" }}>
                {errors?.billing_city?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Pincode
            </Text>
            <Controller
              control={control}
              name="billing_pincode"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter 6-digit pincode"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_pincode", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_pincode && (
              <Text style={{ color: "red" }}>
                {errors?.billing_pincode?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              State
            </Text>
            <Controller
              control={control}
              name="billing_state"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your state"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_state", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_state && (
              <Text style={{ color: "red" }}>
                {errors?.billing_state?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Country
            </Text>
            <Controller
              control={control}
              name="billing_country"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Enter your country"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("billing_country", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.billing_country && (
              <Text style={{ color: "red" }}>
                {errors?.billing_country?.message!.toString() || ""}
              </Text>
            )}
          </View>
        </View>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
              marginTop: 15,
            },
          ]}>
          <Text
            style={{
              ...FONTS.fontMedium,
              fontSize: 18,
              color: colors.title,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              marginHorizontal: -15,
              paddingHorizontal: 15,
              paddingBottom: 15,
            }}>
            Save Address As
          </Text>
          <View
            style={{
              flexDirection: "row",
              paddingTop: 15,
              paddingBottom: 10,
            }}>
            {productSizes.map((data, index) => {
              return (
                <TouchableOpacity
                  onPress={() => setActiveSize(data)}
                  key={index}
                  style={[
                    {
                      height: 40,
                      width: 75,
                      borderRadius: 4,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 1,
                      borderColor: COLORS.primaryLight,
                      marginHorizontal: 4,
                      //backgroundColor:theme.dark ? 'rgba(255,255,255,0.10)': colors.background
                    },
                    activeSize === data && {
                      backgroundColor: COLORS.primary,
                      borderColor: COLORS.primary,
                    },
                  ]}>
                  <Text
                    style={[
                      {
                        ...FONTS.fontMedium,
                        fontSize: 14,
                        color: colors.title,
                      },
                      activeSize === data && {
                        color: theme.dark ? COLORS.white : colors.card,
                      },
                    ]}>
                    {data}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[GlobalStyleSheet.container, { padding: 0 }]}>
        <View
          style={{
            height: 88,
            width: "100%",
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            justifyContent: "center",
            paddingHorizontal: 15,
            shadowColor: "#000",
            shadowOffset: {
              width: 2,
              height: 2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 5,
          }}>
          <Button
            title="Save Address"
            color={COLORS.secondary}
            text={COLORS.title}
            onPress={onSubmit}
            disabled={isPending}
          />
        </View>
      </View>
    </View>
  );
};

export default AddDeliveryAddress;
