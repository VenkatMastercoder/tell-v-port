import React from "react";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { COLORS, FONTS } from "../../../constants/theme";
import { useTheme } from "@react-navigation/native";
import { GlobalStyleSheet } from "../../../constants/StyleSheet";
import { useCheckNetwork } from "../../../hooks/useCheckNetwork";

const Categories = ({ categories, navigation }: any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  return (
    <View
      style={[
        GlobalStyleSheet.container,
        {
          paddingHorizontal: 0,
          backgroundColor: colors.card,
          marginBottom:10
        },
      ]}>
      <View>
        <ScrollView
          horizontal
          contentContainerStyle={{ paddingHorizontal: 20, flexGrow: 1 }}
          showsHorizontalScrollIndicator={false}>
          {categories.map((data: any) => {
            return (
              <TouchableOpacity
                activeOpacity={0.5}
                key={data.category_id}
                style={{ alignItems: "center", marginRight: 20 }}
                onPress={async () => {
                  const checkNetworkConnection = useCheckNetwork();
                  if (!(await checkNetworkConnection())) return;
                  navigation.navigate("CategoryProducts", {
                    category_id: data.category_id,
                  });
                }}>
                <View
                  style={{
                    height: 60,
                    width: 60,
                    borderRadius: 50,
                    borderWidth: 1,
                    borderColor: COLORS.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                  <Image
                    style={{ height: 40, width: 45, resizeMode: "contain" }}
                    source={{ uri: data.image_url }}
                  />
                </View>
                <Text
                  style={[
                    FONTS.fontRegular,
                    { fontSize: 13, color: colors.title, marginTop: 10 },
                  ]}>
                  {data.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

export default Categories;
