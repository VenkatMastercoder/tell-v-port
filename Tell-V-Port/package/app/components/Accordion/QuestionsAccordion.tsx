import { View, Text, TouchableOpacity } from "react-native";
import React, { useState } from "react";
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";
//import FeatherIcon from 'react-native-vector-icons/Feather';
import { Feather } from "@expo/vector-icons";
import Accordion from "react-native-collapsible/Accordion";

const QuestionsAccordion = () => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const [activeSections, setActiveSections] = useState([0]);
  const setSections = (sections: any) => {
    setActiveSections(sections.includes(undefined) ? [] : sections);
  };

  const SECTIONS = [
    {
      title: "Do you offer special deals or promotional discounts?",
      content:
        'Check out our "Combo Products" section for the latest deals and promotions. We regularly update our offers to bring you the best value on your favorite items.',
    },
    {
      title: "What is StreetMall and how does it work?",
      content:
        "StreetMall is your one-stop online marketplace featuring a diverse selection of products including fashion, electronics, home essentials, and more. Our platform makes shopping convenient and secure for all your needs.",
    },
    {
      title: "How do you protect customer data and privacy?",
      content:
        "Your privacy and security are our top priorities. We employ state-of-the-art encryption technology to safeguard your personal information and transaction data.",
    },
    {
      title: "What's the process for setting up a new account?",
      content:
        'Getting started is easy - just tap the "Sign Up" button on the home screen, enter your information, and verify your phone number to begin shopping.',
    },
    {
      title: "Which payment options do you support?",
      content:
        "Currently, we support only Cash on Delivery (COD). Other payment methods, including credit/debit cards and net banking, will be enabled soon.",
    },
    {
      title: "Tell me about your shipping and delivery timeframes",
      content:
        "We strive to deliver products quickly and safely. Delivery times vary by location and product type. You can track your order in the 'My Orders' section of our app. Once your product is shipped, a tracking link will be sent to you via email and SMS to track your shipment.",
    },
    {
      title: "Where can I find my ongoing orders and delivery status?",
      content:
        "You can find your ongoing orders and delivery status in the 'My Orders' section of our app. Once your order is shipped, we will send you a tracking link via email and SMS to monitor your delivery progress in real-time.",
    },
    {
      title: "What if I need to return something?",
      content:
        "We offer a simple 3-day return window after delivery. Visit our Return Policy page for detailed guidelines on our hassle-free return process.",
    },
    {
      title: "How do I get help with my purchase?",
      content:
        'Our dedicated support team is ready to assist you 24/7. Simply visit the "Contact Us" section in the app to connect with our customer service representatives.',
    },
  ];

  const AccordionHeader = (item: any, _: any, isActive: any) => {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 12,
          paddingHorizontal: 15,
        }}>
        <Text
          style={[
            FONTS.fontMedium,
            { fontSize: 14, color: colors.title, flex: 1 },
          ]}>
          {item.title}
        </Text>
        {/* <Feather name={isActive ? "chevron-up" : "chevron-down"} size={18} color={colors.title} /> */}
        <Feather
          size={24}
          color={colors.title}
          name={isActive ? "chevron-up" : "chevron-down"}
        />
      </View>
    );
  };

  const AccordionBody = (item: any, _: any, isActive: any) => {
    return (
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingVertical: 10,
          paddingHorizontal: 15,
        }}>
        <Text style={[FONTS.fontSm, { color: colors.text, lineHeight: 20 }]}>
          {item.content}
        </Text>
      </View>
    );
  };

  return (
    <>
      <Accordion
        sections={SECTIONS}
        duration={300}
        sectionContainerStyle={{
          // borderWidth: 1,
          // borderColor: theme.dark ? COLORS.white : colors.borderColor,
          marginBottom: 10,
          //paddingHorizontal: 20,
          borderRadius: 10,
          backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
        }}
        activeSections={activeSections}
        onChange={setSections}
        touchableComponent={TouchableOpacity}
        renderHeader={AccordionHeader}
        renderContent={AccordionBody}
      />
    </>
  );
};

export default QuestionsAccordion;
