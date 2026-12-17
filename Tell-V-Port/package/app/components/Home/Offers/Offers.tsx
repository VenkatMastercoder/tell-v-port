import React, { useState } from "react";
import { View, Text, Image, ScrollView, TouchableOpacity } from "react-native";
import { COLORS, FONTS } from "../../../constants/theme";
import { useTheme } from "@react-navigation/native";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";

const Offers = ({ offers, navigation }: any) => {
  const [Select, setSelect] = useState(offers[0]);

  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  return (
    <View
      style={[
        GlobalStyleSheet.container,
        { paddingHorizontal: -15, paddingVertical: 20, paddingBottom: 15 },
      ]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
          {offers.map((data: any, index: any) => {
            return (
              <TouchableOpacity
                key={index}
                style={[
                  {
                    padding: 10,
                    backgroundColor: theme.dark
                      ? "rgba(255,255,255,.1)"
                      : colors.card,
                    borderRadius: 4,
                  },
                  Select === data && {
                    backgroundColor: COLORS.primary,
                  },
                ]}
                onPress={() => {
                  setSelect(data);
                  navigation.navigate("Products");
                }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}>
                  <Image
                    style={{
                      height: 45,
                      width: 45,
                      tintColor:
                        Select === data ? COLORS.white : COLORS.primary,
                    }}
                    source={data.image}
                  />
                  <View>
                    <Text
                      style={[
                        FONTS.fontMedium,
                        {
                          fontSize: 15,
                          color: Select === data ? COLORS.white : colors.title,
                        },
                      ]}>
                      {data.title}
                    </Text>
                    <Text
                      style={[
                        FONTS.fontRegular,
                        {
                          fontSize: 12,
                          color: Select === data ? COLORS.white : colors.title,
                          opacity: 0.7,
                        },
                      ]}>
                      {data.text}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default Offers;
