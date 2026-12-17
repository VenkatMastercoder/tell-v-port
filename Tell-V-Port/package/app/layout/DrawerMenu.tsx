import React, { useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Animated,
  Clipboard,
} from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { IMAGES } from "../constants/Images";
import { COLORS, FONTS } from "../constants/theme";
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch } from "react-redux";
import { closeDrawer } from "../redux/actions/drawerAction";
import useUserStore from "../store/useStore";
import { useFormatUserRole } from "../utils/useFormatUserRole";
import * as Burnt from "burnt";
import { useCheckNetwork } from "../hooks/useCheckNetwork";
const DrawerMenu = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const user = useUserStore((state) => state.user);
  const clearUserData = useUserStore((state) => state.clearUserData);
  const { colors }: { colors: any } = theme;

  const navigation = useNavigation<any>();

  const handleCopyUserId = () => {
    if (user?.user_id) {
      Clipboard.setString(user.user_id);
      Burnt.toast({
        title: "Copied to clipboard",
        preset: "done",
        haptic: "success",
      });
    }
  };

  const handlePress = async (data: any) => {
    const checkNetworkConnection = useCheckNetwork();
    if (!(await checkNetworkConnection())) return;
    if (data.name === "Logout" || data.name === "Login") {
      clearUserData();
      navigation.navigate("SingIn");
    } else {
      dispatch(closeDrawer());
      if (data.navigate === "CategoryProducts") {
        navigation.navigate(data.navigate, { category_id: "" }); // Pass empty category_id initially
      } else {
        data.navigate === "DrawerNavigation"
          ? dispatch(closeDrawer())
          : dispatch(closeDrawer());
        navigation.navigate(data.navigate);
      }
    }
  };

  const MenuItems = [
    {
      icon: IMAGES.home,
      name: "Home",
      navigate: "Home",
    },
    // {
    //   icon: IMAGES.producta,
    //   name: "Products",
    //   navigate: "CategoryProducts",
    // },
    {
      icon: IMAGES.heart2,
      name: "Amenities",
      navigate: "Amenities",
    },
    // {
    //   icon: IMAGES.order,
    //   name: "My Orders",
    //   navigate: "Myorder",
    // },
    // {
    //     icon: IMAGES.components,
    //     name: "Components",
    //     navigate: "Components",
    // },
    // {
    //   icon: IMAGES.shopping,
    //   name: "My Cart",
    //   navigate: "MyCart",
    // },
    // {
    //   icon: IMAGES.user3,
    //   name: "Profile",
    //   navigate: "Profile",
    // },
    // {
    //   icon: IMAGES.logout,
    //   name: user ? "Logout" : "Login",
    //   navigate: "SingIn",
    // },
  ];

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View
        style={{
          flex: 1,
          backgroundColor: theme.dark ? COLORS.title : colors.card,
          paddingHorizontal: 15,
          paddingVertical: 15,
        }}
      >
        {user?.user_id !== undefined && user.user_id !== null ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              borderBottomWidth: 1,
              borderBottomColor: COLORS.primaryLight,
              paddingBottom: 20,
              paddingTop: 10,
              marginHorizontal: -15,
              paddingHorizontal: 15,
            }}
          >
            {/* <Image
              source={IMAGES.small6}
              style={{
                height: 60,
                width: 60,
                borderRadius: 10,
                marginRight: 10,
              }}
            /> */}
            <View
              style={{
                flex: 1,
              }}
            >
              <Text
                style={[
                  FONTS.fontSemiBold,
                  { color: colors.title, fontSize: 18 },
                ]}
              >
                {user?.name}
              </Text>
              {user?.role !== "CUSTOMER" && (
                <Text
                  style={[
                    FONTS.fontRegular,
                    { color: COLORS.primary, fontSize: 12 },
                  ]}
                >
                  {useFormatUserRole(user?.role)}
                </Text>
              )}
              {user?.role !== "CUSTOMER" && (
                <View style={{ flex: 1 }}>
                  <TouchableOpacity
                    onPress={handleCopyUserId}
                    style={{
                      alignSelf: "flex-start",
                      borderWidth: 1,
                      borderColor: COLORS.primary,
                      borderRadius: 20,
                      backgroundColor: colors.card,
                      paddingVertical: 3,
                      paddingHorizontal: 5,
                      marginTop: 5,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Text
                        style={[
                          FONTS.fontRegular,
                          { color: COLORS.primary, fontSize: 14 },
                        ]}
                      >
                        {user?.user_id}
                      </Text>
                      <FeatherIcon
                        name="copy"
                        size={14}
                        color={COLORS.primary}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        ) : (
          <></>
        )}

        <View style={{ flex: 1, paddingVertical: 15 }}>
          {MenuItems.map((data, index) => {
            return (
              <TouchableOpacity
                onPress={() => handlePress(data)}
                key={index}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 5,
                  marginBottom: 0,
                  justifyContent: "space-between",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View
                    style={{
                      height: 40,
                      width: 40,
                      borderWidth: 1,
                      borderColor: COLORS.primaryLight,
                      borderRadius: 4,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Image
                      source={data.icon}
                      style={{
                        height: 18,
                        width: 18,
                        tintColor: COLORS.primary,
                        //marginRight:14,
                        resizeMode: "contain",
                      }}
                    />
                  </View>
                  <Text
                    style={[
                      FONTS.fontRegular,
                      { color: colors.title, fontSize: 16 },
                    ]}
                  >
                    {data.name}
                  </Text>
                </View>
                <FeatherIcon
                  size={20}
                  color={colors.title}
                  name={"chevron-right"}
                />
              </TouchableOpacity>
            );
          })}
        </View>
        <View
          style={{
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: COLORS.primaryLight,
            marginHorizontal: -15,
            paddingHorizontal: 15,
          }}
        >
          <Text
            style={[FONTS.fontSemiBold, { color: colors.title, fontSize: 13 }]}
          >
            StreetMall <Text style={[FONTS.fontRegular]}>Commerce Store</Text>
          </Text>
          <Text
            style={[FONTS.fontRegular, { color: colors.title, fontSize: 13 }]}
          >
            App Version 0.2.1 - Beta
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default DrawerMenu;
