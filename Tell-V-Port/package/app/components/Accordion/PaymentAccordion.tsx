import { View, Text, Image, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { useTheme } from "@react-navigation/native";
import { IMAGES } from "../../constants/Images";
import { COLORS, FONTS } from "../../constants/theme";
import Accordion from "react-native-collapsible/Accordion";

type Props = {
  component?: any;
  Payment?: any;
  netbanking?: any;
};

const PaymentAccordion = ({ component, Payment, netbanking }: Props) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const [activeSections] = useState([0]);

  const setSections = (sections: any) => {
    // Do nothing - this keeps section 0 always selected
  };

  const SECTIONS = [
    {
      icon: IMAGES.dollar,
      title: "Cash on Delivery(Cash/UPI)",
      content:
        "Please have your cash or UPI payment ready at the time of delivery. Thank you for choosing us.",
      disabled: false,
    },
    {
      icon: IMAGES.dollar,
      title: "Google Pay/Phone Pay/BHIM UPI",
      content: "Coming Soon",
      disabled: true,
    },
  ];

  const AccordionHeader = (item: any, index: number, isActive: boolean) => {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 12,
          paddingHorizontal: 15,
          opacity: item.disabled ? 0.5 : 1,
        }}>
        <Image
          style={{
            height: 20,
            width: 20,
            resizeMode: "contain",
            tintColor: COLORS.primary,
            marginRight: 10,
          }}
          source={item.icon}
        />
        <Text
          style={[
            FONTS.fontMedium,
            { fontSize: 14, color: colors.title, flex: 1 },
          ]}>
          {item.title}
        </Text>
        {item.disabled && (
          <Text
            style={[
              FONTS.fontMedium,
              { fontSize: 12, color: COLORS.primary, marginRight: 10 },
            ]}>
            Coming Soon
          </Text>
        )}
        <View
          style={{
            backgroundColor: COLORS.primaryLight,
            width: 24,
            height: 24,
            borderRadius: 50,
            alignItems: "center",
            justifyContent: "center",
          }}>
          <View
            style={[
              {
                width: 14,
                height: 14,
                backgroundColor: COLORS.primaryLight,
                borderRadius: 50,
              },
              index === 0 && {
                backgroundColor: COLORS.primary,
              },
            ]}></View>
        </View>
      </View>
    );
  };

  const AccordionBody = (content: any, index: number, isActive: boolean, sections: any[]) => {
    return (
      <View
        style={[
          {
            borderTopWidth: 1,
            borderTopColor: "#CCCCCC",
            paddingVertical: 10,
            paddingHorizontal: 15,
          },
          content.disabled && { height: 0, padding: 0, borderTopWidth: 0 }
        ]}>
        {!content.disabled && (
          <Text style={[FONTS.fontSm, { color: colors.text, lineHeight: 20 }]}>
            {content.content}
          </Text>
        )}
      </View>
    );
  };

  return (
    <Accordion
      sections={SECTIONS}
      duration={300}
      sectionContainerStyle={{
        marginBottom: 15,
        backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
      }}
      activeSections={activeSections}
      onChange={setSections}
      touchableComponent={TouchableOpacity}
      renderHeader={AccordionHeader}
      renderContent={AccordionBody}
    />
  );
};

export default PaymentAccordion;