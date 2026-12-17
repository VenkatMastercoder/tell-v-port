import React, { useRef, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";
import RBSheet from "react-native-raw-bottom-sheet";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import RequestSheet from "../../components/BottomSheet/RequestSheet";
import Header from "../../layout/Header";
import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import * as Burnt from "burnt";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import useUserStore from "../../store/useStore";
import { useUpdateUserProfileMutation } from "../../api/users/mutations";

const RequestID = () => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const user = useUserStore((state) => state.user);

  const signUpSchema = z.object({
    name: z.string().min(1, "Name is required"),
    age: z
      .string()
      .min(1, "Age is required")
      .max(3, "Age Must be Less Than 100")
      .regex(/^\d+$/, "Age must be a number"),
    mail: z.string().email(),
  });

  const sheetRef = useRef<RBSheet | null>(null);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [isFocused, setisFocused] = useState(false);
  const [isFocused1, setisFocused1] = useState(false);
  const [isFocused2, setisFocused2] = useState(false);
  const [isFocused3, setisFocused3] = useState(false);

  const { mutateAsync: updateUser, isPending: loading } =
    useUpdateUserProfileMutation();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: user?.name,
      age: user?.age,
      mail: user?.email,
    },
  });

  const handleOpenSheet = () => {
    setShowBottomSheet(true);
    sheetRef.current?.open();
  };

  const handleUpdateProfile = async (data: any) => {
    const submitData = {
      ...data,
      email: data.mail,
      address: {},
    };

    try {
      const response = await updateUser({
        userId: user?.user_id!,
        updatedUserData: submitData,
      });

      if (response.success) {
        Burnt.toast({
          title: "Success",
          message: "Profile updated successfully.",
          preset: "done",
          haptic: "success",
        });
      } else {
        Burnt.toast({
          title: "An error Occurred",
          message: "An error occurred. Please try again.",
          preset: "error",
          haptic: "error",
        });
      }
    } catch (error) {
      Burnt.toast({
        title: "An error Occurred",
        message: "An error occurred. Please try again.",
        preset: "error",
        haptic: "error",
      });
    }
  };

  return (
    <View style={{ backgroundColor: colors.background, flex: 1 }}>
      <Header title="Edit Profile" leftIcon="back" titleRight />
      <ScrollView contentContainerStyle={{ flex: 1 }}>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,
            },
          ]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
            <View>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 24, color: colors.title },
                ]}>
                {user?.name || "Loading..."}
              </Text>
              <Text
                style={[
                  FONTS.fontMedium,
                  { fontSize: 13, color: COLORS.primary },
                ]}>
                Last Edited:{" "}
                {user?.updated_at && !isNaN(new Date(user.updated_at).getTime())
                  ? new Date(user.updated_at).toLocaleString("en-IN", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })
                  : "N/A"}
              </Text>
            </View>
          </View>
        </View>
        <View
          style={[
            GlobalStyleSheet.container,
            {
              backgroundColor: theme.dark
                ? "rgba(255,255,255,.1)"
                : colors.card,

              paddingVertical: 10,
            },
          ]}>
          <View style={{ marginBottom: 20, marginTop: 10 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Your Name
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused(true)}
                  onBlur={() => setisFocused(false)}
                  isFocused={isFocused}
                  inputBorder
                  placeholder="Name"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("name", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.name && (
              <Text style={{ color: "red" }}>
                {errors?.name?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 15 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Your Age
            </Text>
            <Controller
              control={control}
              name="age"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused2(true)}
                  onBlur={() => setisFocused2(false)}
                  isFocused={isFocused2}
                  inputBorder
                  placeholder="Age"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("age", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.age && (
              <Text style={{ color: "red" }}>
                {errors?.age?.message!.toString() || ""}
              </Text>
            )}
          </View>

          <View style={{ marginBottom: 15 }}>
            <Text
              style={{
                ...FONTS.fontMedium,
                fontSize: 13,
                color: COLORS.primary,
              }}>
              Your Email
            </Text>
            <Controller
              control={control}
              name="mail"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onFocus={() => setisFocused2(true)}
                  onBlur={() => setisFocused2(false)}
                  isFocused={isFocused2}
                  inputBorder
                  placeholder="Email"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    setValue("mail", text);
                  }}
                  style={{ borderColor: COLORS.primaryLight, paddingLeft: 0 }}
                />
              )}
            />
            {errors.mail && (
              <Text style={{ color: "red" }}>
                {errors?.mail?.message!.toString() || ""}
              </Text>
            )}
          </View>

          {user?.role === 'CUSTOMER' ? (
            <View style={{ marginBottom: 15, width: 100 }}>
              <Button
                title={"Delete User"}
                color={colors.notification}
                size={"sm"}
                onPress={() => {
                  Linking.openURL("https://account.smcommerce.in");
                }}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View
        style={[
          GlobalStyleSheet.container,
          { paddingHorizontal: 0, paddingBottom: 0 },
        ]}>
        <View
          style={{
            height: 88,
            width: "100%",
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            justifyContent: "center",
            paddingHorizontal: 15,
          }}>
          <Button
            title={loading ? "Please wait..." : "Update Profile"}
            color={COLORS.secondary}
            text={COLORS.title}
            onPress={handleSubmit(handleUpdateProfile)}
            disabled={loading}
          />
        </View>
      </View>
      {showBottomSheet && (
        <RBSheet
          ref={sheetRef}
          closeOnDragDown={true}
          height={435}
          openDuration={100}
          customStyles={{
            container: {
              backgroundColor: COLORS.card,
            },
            draggableIcon: {
              marginTop: 10,
              marginBottom: 5,
              height: 5,
              width: 80,
              backgroundColor: COLORS.borderColor,
            },
          }}>
          <RequestSheet sheetRef={sheetRef} />
        </RBSheet>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  theadItem: {
    flex: 1,
    alignSelf: "stretch",
    paddingHorizontal: 10,
    paddingVertical: 12,
    ...FONTS.font,
    color: COLORS.text,
  },
  tbodyItem: {
    flex: 1,
    alignSelf: "stretch",
    paddingHorizontal: 10,
    paddingVertical: 12,
    ...FONTS.font,
    ...FONTS.fontMedium,
    color: COLORS.title,
  },
});

export default RequestID;
