import { Text, View } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import { useTheme } from "react-native-paper";
import { useEffect, useRef, useState } from "react";
import Button from "../../components/Button/Button";

export default function NoInternetModal({
  showAlert,
  setShowAlert,
  setRefreshNet,
}: {
  showAlert: boolean;
  setShowAlert: (showModal: boolean) => void;
  setRefreshNet: (refreshNet: boolean) => void;
}) {
  const sheetRef = useRef<RBSheet | null>(null);
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  useEffect(() => {
    if (showAlert) {
      sheetRef.current?.open();
    }
  }, [showAlert]);

  return (
    <RBSheet
      ref={sheetRef}
      closeOnDragDown={true}
      height={220}
      openDuration={100}
    customStyles={{
      container: {
        backgroundColor: COLORS.card,
      },
      draggableIcon: {
        marginTop: 10,
        marginBottom: 5,
        height: 5,
        width: 80,
        backgroundColor: COLORS.borderColor,
      },
    }}>
    <View
      style={[
        GlobalStyleSheet.container,
        {
          backgroundColor: theme.dark
            ? "rgba(255,255,255,.1)"
            : colors.card,
        },
      ]}>
      <View
        style={{
          justifyContent: "center",
          alignSelf: "center",
        }}>
        <View
          style={{
            justifyContent: "center",
            alignSelf: "center",
            marginBottom: 20,
          }}>
          <Text
            style={[
              FONTS.fontBold,
              { fontSize: 20, color: colors.title },
            ]}>
            You are Offline
          </Text>
        </View>
        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 20,
          }}>
          <Text
            style={[
              FONTS.fontMedium,
              { fontSize: 16, color: COLORS.gray },
            ]}>
            You are not connected to internet
          </Text>
          <Text
            style={[
              FONTS.fontMedium,
              { fontSize: 16, color: COLORS.gray },
            ]}>
            Please Connect to the internet and try again
          </Text>
        </View>
      </View>
      <Button
        title="Reload"
        onPress={() => {
          setRefreshNet(true);
          setShowAlert(false);
        }}
        text={COLORS.title}
        color={COLORS.secondary}
      />
    </View>
  </RBSheet>
  );
}
