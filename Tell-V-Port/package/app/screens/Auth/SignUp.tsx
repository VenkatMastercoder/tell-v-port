import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  BackHandler,
  Platform,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { useTheme } from "@react-navigation/native";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../../navigation/RootStackParamList";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import SelectCountery from "../../components/SelectCountery";
import { debounce } from "lodash";
import * as Burnt from "burnt";
import {
  useSendOtpMutation,
  useValidateReferralIdMutation,
} from "../../api/auth/login/mutations";
import * as Network from "expo-network";
import RBSheet from "react-native-raw-bottom-sheet";
import NoInternetModal from "../../components/Modal/NoInternetModal";
import { useCheckNetwork } from "../../hooks/useCheckNetwork";

type SignUpScreenProps = StackScreenProps<RootStackParamList, "SignUp">;
const signUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z
    .string()
    .min(1, "Age is required")
    .max(2, "Age Must be Less Than 100")
    .regex(/^\d+$/, "Age must be a number")
    .refine((val) => parseInt(val) >= 18, "You must be at least 18 years old"),
  mail: z.string().email("Invalid email format"),
  mobile_number: z
    .string()
    .regex(/^\d*$/, "Mobile number must contain only digits") 
    .min(1, "Mobile number is required")
    .min(10, "Mobile number must be at least 10 digits")
    .max(10, "Mobile number must be at most 10 digits"),
  parent_id: z.string().optional().nullable(),
});

const SignUp = ({ navigation }: SignUpScreenProps) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const [isReferralValid, setIsReferralValid] = useState(false);
  const [isReferralChecked, setIsReferralChecked] = useState(false);
  const [debouncedReferralId, setDebouncedReferralId] = useState("");

  const [newUserRole, setNewUserRole] = useState<any>();

  const sheetRef = useRef<RBSheet | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [isConnected, setIsConnected] = useState(null);
  const [refershNet, setRefershNet] = useState(false);

  useEffect(() => {
    const handleBackPress = () => {
      navigation.navigate("DrawerNavigation", { screen: "Home" });
      return true;
    };

    BackHandler.addEventListener("hardwareBackPress", handleBackPress);

    return () => {
      BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
    };
  }, []);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const networkState: any = await Network.getNetworkStateAsync();

        setIsConnected(networkState.isConnected);
        if (networkState.isInternetReachable === false) {
          console.log("networkState", networkState);
          setShowAlert(true);
          sheetRef.current?.open();
        }
      } catch (error) {
        console.error("Error checking network status:", error);
        setShowAlert(true);
        sheetRef.current?.open();
      }
    };

    checkConnection();
  }, [refershNet]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, touchedFields },
    watch,
  } = useForm({
    resolver: zodResolver(signUpSchema),
    mode: "onChange", // Add this to enable real-time validation
    defaultValues: {
      // Add default values to ensure fields are initialized
      name: "",
      age: "",
      mail: "",
      mobile_number: "",
      parent_id: "",
    },
  });

  const roleHierarchy: { [key: string]: string } = {
    COMPANY: "ZONAL",
    ZONAL: "FRANCHISE_PARTNER",
    FRANCHISE_PARTNER: "DISTRIBUTOR",
    DISTRIBUTOR: "CUSTOMER",
    CUSTOMER: "",
  };

  const getNextRole = (currentRole: string): string => {
    return roleHierarchy[currentRole] || "";
  };

  const isValidParentId = watch("parent_id");

  const { mutateAsync: validateReferralIds, isPending: referralLoading } =
    useValidateReferralIdMutation();
  const { mutateAsync: sendOtp, isPending: otpLoading } = useSendOtpMutation();

  const onSubmit = async (data: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;

    try {
      const parentId = data.parent_id?.trim() ? data.parent_id : "DR-NQMUGS";
      const role = data.parent_id
        ? getNextRole(newUserRole?.role || "DISTRIBUTOR")
        : "CUSTOMER";

      const response = await sendOtp({
        mobile_number: data.mobile_number,
      });

      if (response.success) {
        Burnt.toast({
          title: "Otp Send",
          message: "Otp Send Successfully.",
          preset: "done",
          haptic: "success",
        });
        navigation.navigate("PhoneNumberVerification", {
          name: data.name,
          age: data.age,
          mobile_number: data.mobile_number,
          mail: data.mail,
          parent_id: parentId,
          role: role,
          otp_id: response.data.otp_id,
        });
      } else {
        console.log("response", response);
        Burnt.toast({
          title: "Registration failed",
          message:
            response.data.message ||
            "Registration failed. Please ensure all fields are correctly filled and try again.",
          preset: "done",
          haptic: "error",
        });
      }
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        console.log("error", error);
        Burnt.toast({
          title: error.response.data.message || "Registration failed",
          message:
            error.response.data.message ||
            "Registration failed due to invalid input.",
          preset: "done",
          haptic: "error",
        });
      } else {
        Burnt.toast({
          title: "Registration failed",
          message:
            "An error occurred during registration. Please try again later.",
          preset: "done",
          haptic: "error",
        });
      }
    }
  };

  // Function to validate referral ID
  const validateReferralId = async (referralId: string) => {
    try {
      const response = await validateReferralIds(referralId);
      setIsReferralValid(response.success);
      setNewUserRole(response.data);
      setIsReferralChecked(true);
    } catch (error) {
      console.error("Error validating referral ID:", error);
      setIsReferralValid(false);
      setIsReferralChecked(true);
    }
  };

  const debouncedValidateReferralId = useCallback(
    debounce((referralId: string) => {
      validateReferralId(referralId);
    }, 500),
    []
  );

  // Update the debounced referral ID when the input changes
  useEffect(() => {
    if (debouncedReferralId) {
      debouncedValidateReferralId(debouncedReferralId);
    } else {
      setIsReferralChecked(false); // Reset the check status if input is cleared
    }
  }, [debouncedReferralId]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.primary }}>
      <View style={[GlobalStyleSheet.container, { paddingVertical: 20 }]}>
        {showAlert && (
          <NoInternetModal
            showAlert={showAlert}
            setShowAlert={setShowAlert}
            setRefreshNet={setRefershNet}
          />
        )}
        <View
          style={[
            GlobalStyleSheet.row,
            { alignItems: "center", justifyContent: "space-between" },
          ]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather size={24} color={COLORS.card} name={"arrow-left"} />
            </TouchableOpacity>
            <Text
              style={[FONTS.fontMedium, { fontSize: 20, color: COLORS.card }]}>
              Create Account
            </Text>
          </View>
        </View>
      </View>
      <View
        style={{
          flex: 1,
          backgroundColor: theme.dark ? colors.background : colors.card,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
        }}>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              flex: 1,
              marginTop: 15,
            },
          ]}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}>
            <Text
              style={[FONTS.fontMedium, { fontSize: 18, color: colors.title }]}>
              Get Ready to Access the New shopping experience?
            </Text>
            <Text
              style={[FONTS.fontRegular, { fontSize: 14, color: colors.text }]}>
              Register Using Your Phone Number To Begin
            </Text>

            <View style={{ paddingTop: 15 }}>
              <Text
                style={[
                  FONTS.fontMedium,
                  {
                    fontSize: 12,
                    color: COLORS.primary,
                  },
                ]}>
                Your Name
              </Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    inputBorder
                    icon={
                      <FontAwesome
                        name={"user"}
                        size={20}
                        color={COLORS.primary}
                      />
                    }
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    style={{ borderColor: COLORS.primary, paddingLeft: 40 }}
                  />
                )}
              />
              {errors.name && (
                <Text style={[FONTS.fontRegular, { color: "red" }]}>
                  {errors?.name?.message!.toString() || ""}
                </Text>
              )}
            </View>

            <View style={{ paddingTop: 15 }}>
              <Text
                style={[
                  FONTS.fontMedium,
                  {
                    fontSize: 12,
                    color: COLORS.primary,
                  },
                ]}>
                Age
              </Text>
              <Controller
                control={control}
                name="age"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    inputBorder
                    icon={
                      <FontAwesome
                        name={"calendar"}
                        size={20}
                        color={COLORS.primary}
                      />
                    }
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    keyboardType="number-pad"
                    style={{ borderColor: COLORS.primary, paddingLeft: 40 }}
                  />
                )}
              />
              {errors.age && (
                <Text style={[FONTS.fontRegular, { color: "red" }]}>
                  {errors?.age?.message!.toString() || ""}
                </Text>
              )}
            </View>

            <View style={{ paddingTop: 15 }}>
              <Text
                style={[
                  FONTS.fontMedium,
                  {
                    fontSize: 12,
                    color: COLORS.primary,
                  },
                ]}>
                Your Email
              </Text>
              <Controller
                control={control}
                name="mail"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    inputBorder
                    icon={
                      <FontAwesome
                        name={"envelope"}
                        size={20}
                        color={COLORS.primary}
                      />
                    }
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    style={{ borderColor: COLORS.primary, paddingLeft: 40 }}
                  />
                )}
              />
              {errors.mail && (
                <Text style={[FONTS.fontRegular, { color: "red" }]}>
                  {errors?.mail?.message!.toString() || ""}
                </Text>
              )}
            </View>

            <View style={{ paddingTop: 15 }}>
              <Text
                style={[
                  FONTS.fontMedium,
                  {
                    fontSize: 12,
                    color: COLORS.primary,
                  },
                ]}>
                {"Enter Mobile Number"}
              </Text>
            </View>

            <View>
              <Controller
                control={control}
                rules={{ required: true, pattern: /^[0-9]+$/ }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    inputBorder
                    value={value}
                    onChangeText={onChange}
                    keyboardType={"number-pad"}
                    style={{ borderColor: COLORS.primary, paddingLeft: 70 }}
                    onBlur={onBlur}
                  />
                )}
                name="mobile_number"
                defaultValue=""
              />
              {errors.mobile_number && (
                <Text style={[FONTS.fontRegular, { color: "red" }]}>
                  {errors?.mobile_number?.message?.toString() || ""}
                </Text>
              )}
              <View style={{ position: "absolute", top: 12, left: 0 }}>
                <SelectCountery />
              </View>
            </View>

            <View style={{ paddingTop: 15 }}>
              <Text
                style={[
                  FONTS.fontMedium,
                  {
                    fontSize: 12,
                    color: COLORS.primary,
                  },
                ]}>
                Referral Code (Optional)
              </Text>
              <Controller
                control={control}
                name="parent_id"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      alignItems: "center",
                    }}>
                    <Input
                      inputBorder
                      onChangeText={(text) => {
                        onChange(text);
                        setDebouncedReferralId(text);
                      }}
                      onBlur={onBlur}
                      value={value}
                      style={{
                        borderColor: COLORS.primary,
                        flex: 1,
                      }}
                    />
                    <View>
                      {isReferralChecked &&
                        isValidParentId &&
                        (isReferralValid ? (
                          <FontAwesome
                            name="check-circle-o"
                            size={24}
                            color={"green"}
                            style={{ marginLeft: 10 }}
                          />
                        ) : (
                          <FontAwesome
                            name="times-circle-o"
                            size={24}
                            color={"red"}
                            style={{ marginLeft: 10 }}
                          />
                        ))}
                    </View>
                  </View>
                )}
              />
              {/* {errors.parent_id && (
                <Text style={[FONTS.fontRegular, { color: "red" }]}>
                  {errors?.parent_id?.message!.toString() || ""}
                </Text>
              )} */}
            </View>

            <View style={{ paddingTop: 10 }}>
              <Text
                style={[
                  FONTS.fontRegular,
                  { fontSize: 14, color: colors.title },
                ]}>
                By continuing, you agree to StreetMall{" "}
                <Text
                  style={[FONTS.fontSemiBold, { color: COLORS.primary }]}
                  onPress={() => {
                    navigation.navigate("Terms");
                  }}>
                  Terms of Use
                </Text>
                {"\n"}and{" "}
                <Text
                  style={[FONTS.fontSemiBold, { color: COLORS.primary }]}
                  onPress={() => {
                    navigation.navigate("Privacy");
                  }}>
                  Privacy Policy
                </Text>
                .
              </Text>
            </View>
          </ScrollView>

          {/* Bottom section with fixed position */}
          <View
            style={{
              backgroundColor: theme.dark ? colors.background : colors.card,
              paddingHorizontal: 15,
              paddingBottom: Platform.OS === "android" ? 25 : 15,
              borderTopWidth: 1,
              borderTopColor: COLORS.borderColor,
            }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                paddingVertical: 15,
                gap: 5,
              }}>
              <Text
                style={[
                  FONTS.fontRegular,
                  { fontSize: 15, color: colors.title },
                ]}>
                Existing User?
              </Text>
              <TouchableOpacity
                activeOpacity={0.5}
                onPress={() => navigation.navigate("SingIn")}>
                <Text
                  style={[
                    FONTS.fontRegular,
                    {
                      fontSize: 16,
                      color: COLORS.primary,
                      textDecorationLine: "underline",
                      textDecorationColor: COLORS.primary,
                    },
                  ]}>
                  Log in
                </Text>
              </TouchableOpacity>
            </View>
            <Button
              title={otpLoading ? "Please wait..." : "Continue"}
              onPress={handleSubmit(onSubmit)}
              disabled={
                otpLoading || (debouncedReferralId !== "" && !isReferralValid)
              }
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SignUp;
