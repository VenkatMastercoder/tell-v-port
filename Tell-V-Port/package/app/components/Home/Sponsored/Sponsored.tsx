import React from "react";
import { useTheme } from "@react-navigation/native";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";
import { COLORS, FONTS } from "../../../constants/theme";

const Sponsored = ({ sponsored }: any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  return (
    <>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            paddingHorizontal: 20,
            backgroundColor: colors.card,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.primaryLight,
          },
        ]}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
          <Text
            style={[FONTS.fontMedium, { fontSize: 18, color: colors.title }]}>
            Sponsored
          </Text>
          <Text
            style={[
              FONTS.fontRegular,
              { fontSize: 13, color: COLORS.success },
            ]}>
            Min. 30% Off
          </Text>
        </View>
      </View>
      <View
        style={[
          GlobalStyleSheet.container,
          { paddingHorizontal: 20, backgroundColor: colors.card },
        ]}>
        <View style={{ marginHorizontal: -20, marginVertical: 10 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 15 }}>
            {sponsored.map((data: any, index: any) => {
              return (
                <TouchableOpacity
                  activeOpacity={0.5}
                  // onPress={() => navigation.navigate("Products")}
                  key={index}
                  style={{ marginHorizontal: 5 }}>
                  <Image
                    style={{ width: 170, height: 114, borderRadius: 4 }}
                    source={data.image}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </>
  );
};

export default Sponsored;
