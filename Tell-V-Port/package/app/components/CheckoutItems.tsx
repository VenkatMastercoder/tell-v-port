import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useTheme } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { FONTS } from "../constants/theme";
import {useBuyProductStore, useCartStore} from "../store/useCart";

const CheckoutItems = ({ currentQuantity = 1, productId, type }:any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const incrementQuantity = type === "BUYPRODUCT" ? useBuyProductStore((state) => state.incrementQuantity) : useCartStore((state) => state.incrementQuantity);
  const decrementQuantity = type === "BUYPRODUCT" ? useBuyProductStore((state) => state.decrementQuantity) : useCartStore((state) => state.decrementQuantity);


  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
      }}>
      <TouchableOpacity
        onPress={() => {
          if (currentQuantity > 1) {
            decrementQuantity(productId); // Update the store
          }
        }}
        style={{
          height: 30,
          width: 30,
          alignItems: "center",
          justifyContent: "center",
        }}>
        <Feather size={20} color={colors.text} name={"minus"} />
      </TouchableOpacity>
      <Text
        style={{
          ...FONTS.fontRegular,
          fontSize: 14,
          color: colors.title,
          width: 50,
          textAlign: "center",
        }}>
        {currentQuantity}
      </Text>
      <TouchableOpacity
        onPress={() => incrementQuantity(productId)} // Update the store
        style={{
          height: 30,
          width: 30,
          alignItems: "center",
          justifyContent: "center",
        }}>
        <Feather size={20} color={colors.text} name={"plus"} />
      </TouchableOpacity>
    </View>
  );
};

export default CheckoutItems;
