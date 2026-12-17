import { useTheme } from "@react-navigation/native";
import React, { useState } from "react";
import { TouchableOpacity, View, Image, Text } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { COLORS, FONTS } from "../../constants/theme";
import { IMAGES } from "../../constants/Images";

const ProductOffer = ({ data }: any) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;
  const { refund_policy, free_delivery } = data;

  // Dynamically filter offer data
  const filteredOfferData = [
    free_delivery && {
      image: IMAGES.deliverytruck,
      title: "Free Shipping",
      text: "For all orders over ₹799",
    },
    refund_policy && {
      image: IMAGES.savemoney,
      title: "Money Back Guarantee",
      text: "Any back within 7 days",
    },
    {
      image: IMAGES.check3,
      title: "Secure Payment",
      text: "We ensure secure payment",
    },
    {
      image: IMAGES.technicalsupport,
      title: "Customer Support",
      text: "Call or email us 24/7",
    },
  ].filter(Boolean);

  // Initialize Select with the first item
  const [Select, setSelect] = useState(filteredOfferData[0]);

  return (
    <>
      <View
        style={[
          GlobalStyleSheet.container,
          { paddingHorizontal: -15, paddingVertical: 0, marginTop: 10 },
        ]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 15,
            minWidth: '100%',
            flexGrow: 1,
            justifyContent: filteredOfferData.length <= 2 ? 'flex-start' : 'flex-start'
          }}>
          <View style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 15,
            paddingRight: filteredOfferData.length <= 2 ? 30 : 0
          }}>
            {filteredOfferData.map((data: any, index: any) => {
              const isSelected = JSON.stringify(Select) === JSON.stringify(data);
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
                      minWidth: 120,
                    },
                    isSelected && {
                      backgroundColor: COLORS.primary,
                    },
                  ]}
                  onPress={() => setSelect(data)}>
                  <View style={{ alignItems: "center" }}>
                    <Image
                      style={{
                        height: 45,
                        width: 45,
                        tintColor: isSelected ? COLORS.secondary : COLORS.primary,
                      }}
                      source={data.image}
                    />
                    <View>
                      <Text
                        style={[
                          FONTS.fontMedium,
                          {
                            fontSize: 15,
                            color: isSelected ? COLORS.white : colors.title,
                            textAlign: "center",
                          },
                        ]}>
                        {data.title}
                      </Text>
                      <Text
                        style={[
                          FONTS.fontRegular,
                          {
                            fontSize: 12,
                            color: isSelected ? COLORS.white : colors.title,
                            opacity: 0.7,
                            textAlign: "center",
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
    </>
  );
};

export default ProductOffer;
