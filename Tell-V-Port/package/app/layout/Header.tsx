import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
//import FeatherIcon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from "../constants/theme";
import { Feather } from "@expo/vector-icons";
import { GlobalStyleSheet } from "../constants/StyleSheet";
import { RootStackParamList } from "../navigation/RootStackParamList";
import { StackScreenProps } from "@react-navigation/stack";
import { IMAGES } from "../constants/Images";
import { useSelector } from "react-redux";
import {useCartStore} from "../store/useCart";
import { calculateTotalCartItems } from "../utils/calcuateTotalCartItems";


type Props = {
  title: string;
  leftIcon?: string;
  leftAction?: any;
  transparent?: any;
  productId?: any;
  titleLeft?: any;
  titleLeft2?: any;
  titleRight?: any;
  rightIcon1?: any;
  rightIcon2?: any;
  righttitle?: any;
  righttitle2?: any;
  goBackHome?:any
};

const Header = ({
  title,
  leftIcon,
  leftAction,
  transparent,
  productId,
  titleLeft,
  titleLeft2,
  titleRight,
  rightIcon1,
  rightIcon2,
  righttitle,
  righttitle2,
  goBackHome,
}: Props) => {
  const cart = useCartStore((state)=>state.cart)

  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const navigation = useNavigation<any>();

  return (
    <View
      style={[
        {
          height: 60,
          backgroundColor: COLORS.primary,
          alignItems: "center",
          justifyContent: "center",
        },
        transparent && {
          position: "absolute",
          left: 0,
          right: 0,
          borderBottomWidth: 0,
        },
        Platform.OS === "ios" && {
          backgroundColor: colors.primary,
        },
      ]}>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: 5,
            justifyContent: "space-between",
            //paddingTop:10
          },
        ]}>
        {leftIcon === "back" && (
          <TouchableOpacity
            onPress={() => {
              if (goBackHome) {
                // For example, navigate to a "Home" route
                navigation.navigate("Home");
              } else {
                // Default back behavior
                leftAction ? leftAction() : navigation.goBack();
              }
            }}
            style={[styles.actionBtn, {}]}>
            <Feather size={24} color={COLORS.card} name={"arrow-left"} />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              ...FONTS.fontMedium,
              fontSize: 20,
              color: COLORS.card,
              textAlign: titleLeft ? "left" : "center",
              paddingLeft: titleLeft2 ? 10 : 10,
              paddingRight: titleRight ? 40 : 0,
            }}>
            {title}
          </Text>
          {productId && (
            <Text
              style={{
                ...FONTS.fontSm,
                color: colors.text,
                textAlign: "center",
                marginTop: 2,
              }}>
              {productId}
            </Text>
          )}
        </View>
        {/* {rightIcon1 == "search" && (
          <TouchableOpacity
            onPress={() => navigation.navigate("Search")}
            style={[styles.actionBtn, {}]}>
            <Feather size={22} color={COLORS.card} name={"search"} />
          </TouchableOpacity>
        )} */}
        {righttitle && (
          <View style={[styles.actionBtn, { width: 60 }]}>
            <Text
              style={[FONTS.fontMedium, { fontSize: 13, color: COLORS.card }]}>
              {righttitle}
            </Text>
          </View>
        )}

        {/* {righttitle2 && (
          <View style={[styles.actionBtn, { width: 60 }]}>
            <Text
              style={[FONTS.fontMedium, { fontSize: 13, color: COLORS.card }]}>
              {calculateTotalCartItems()} items
            </Text>
          </View>
        )} */}
        {rightIcon2 == "cart" && (
          <TouchableOpacity
            onPress={() => navigation.navigate("MyCart")}
            style={[styles.actionBtn, {}]}>
            <Image
              style={{ height: 20, width: 20, tintColor: COLORS.card }}
              source={IMAGES.mycart}
            />
            <View
              style={[
                GlobalStyleSheet.notification,
                {
                  position: "absolute",
                  right: 0,
                  bottom: 20,
                  backgroundColor: "#FFE019",
                },
              ]}>
              <Text
                style={{
                  ...FONTS.fontRegular,
                  fontSize: 10,
                  color: COLORS.title,
                }}>
              {calculateTotalCartItems()}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: COLORS.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    ...FONTS.fontMedium,
  },
  actionBtn: {
    height: 35,
    width: 35,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    // position:'absolute',
    // left:10,
    // top:10,
    //backgroundColor:COLORS.background
  },
});

export default Header;
