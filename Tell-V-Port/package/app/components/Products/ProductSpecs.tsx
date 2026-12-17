import React from "react";
import { View, Text, SectionList } from "react-native";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { COLORS, FONTS } from "../../constants/theme";
import { useTheme } from "@react-navigation/native";

interface ProductSpecsProps {
  data?: any;
}

const ProductSpecs: React.FC<ProductSpecsProps> = ({ data }) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const { product_title } = data;

  // Map attributes to a format compatible with SectionList
  const sections = data?.attributes?.map((section: any) => ({
    title: section.attributes_title, // Section title
    data: section.attribute_value || [], // Section data (array of key-value pairs)
  })) || [];

  return (
    <>
      {/* Product Title Section */}
      <View
        style={[
          GlobalStyleSheet.container,
          {
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
            marginTop: 10,
            marginBottom: 10,
          },
        ]}
      >
        <Text style={[FONTS.fontMedium, { fontSize: 16, color: colors.title }]}>
          {product_title} Specs
        </Text>
      </View>

      {/* Specs Section List */}
      <View style={[GlobalStyleSheet.container, { flex: 1, paddingTop: 0 }]}>
        <View style={{ marginHorizontal: -15, marginTop: 0, flex: 1 }}>
          <SectionList
            contentContainerStyle={{
              backgroundColor: colors.card,
              marginTop: -10,
            }}
            scrollEnabled={false}
            sections={sections}
            keyExtractor={(item: any, index: number) => `${item.key}-${index}`} // Unique key
            renderItem={({ item }) => (
              <View
                style={{
                  flexDirection: "row",
                  paddingHorizontal: 15,
                  alignItems: "center",
                  paddingVertical: 5,
                  backgroundColor: colors.card,
                }}
              >
                {/* Key Section */}
                <View style={{ width: "40%" }}>
                  <Text
                    style={{
                      ...FONTS.fontMedium,
                      fontSize: 14,
                      color: colors.text,
                    }}
                    numberOfLines={1} // Ensures key does not wrap
                    ellipsizeMode="tail" // Adds "..." if too long
                  >
                    {item.key}
                  </Text>
                </View>

                {/* Value Section */}
                <View style={{ flex: 1, flexShrink: 1 }}>
                  <Text
                    style={{
                      ...FONTS.fontRegular,
                      fontSize: 14,
                      color: colors.title,
                      flexWrap:"wrap"
                    }}
                  >
                    {item.value}
                  </Text>
                </View>
              </View>
            )}
            renderSectionHeader={({ section: { title } }) => (
              <Text
                style={{
                  ...FONTS.fontRegular,
                  fontSize: 13,
                  color: COLORS.title,
                  paddingLeft: 15,
                  paddingVertical: 5,
                  backgroundColor: COLORS.primaryLight,
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                {title}
              </Text>
            )}
          />
        </View>
      </View>
    </>
  );
};

export default ProductSpecs;
