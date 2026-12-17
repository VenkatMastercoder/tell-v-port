// components/products/ProductDescription.tsx
import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { useTheme } from "@react-navigation/native";
import RenderHTML, { defaultSystemFonts } from "react-native-render-html";

interface ProductDescriptionProps {
  data?: any;
}

const ProductDescription: React.FC<ProductDescriptionProps> = ({ data }) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const { width } = useWindowDimensions();

  const { description } = data;
  const systemFonts = [...defaultSystemFonts, FONTS.fontRegular.fontFamily];

  return (
    <View
      style={[
        GlobalStyleSheet.container,
        {
          backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          marginTop: 10,
        },
      ]}
    >
      <View style={{}}>
        <Text style={[FONTS.fontMedium, { fontSize: 16, color: colors.title }]}>
          Description:
        </Text>
        <RenderHTML
          source={{ html: description }}
          contentWidth={width - 32}
          systemFonts={systemFonts as string[]}
          // tagsStyles={[ { fontFamily:FONTS.fontBold.fontFamily, fontSize: 16, color: colors.title }]}
          tagsStyles={{
            "*": {
              fontSize: 15,
              color: COLORS.text,
              fontFamily: FONTS.fontRegular.fontFamily,
            },
            p: {
              fontSize: 15,
              color: COLORS.text,
              fontFamily: FONTS.fontRegular.fontFamily,
            },
          }}
          enableExperimentalMarginCollapsing={true}
        />
      </View>
    </View>
  );
};

export default ProductDescription;
