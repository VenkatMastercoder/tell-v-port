import React, { useState, useRef } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import { COLORS, FONTS } from "../../constants/theme";
import { GlobalStyleSheet } from "../../constants/StyleSheet";
import Input from "../Input/Input";
import Button from "../Button/Button";
import RBSheet from "react-native-raw-bottom-sheet";
import SuccessSheet from "./SuccessSheet";
import useUserStore from "../../store/useStore";
import { useRequestDummyIdsMutation } from "../../api/requestId/mutations";

type Props = {
  sheetRef: any;
};

const RequestSheet = ({ sheetRef }: Props) => {
  const theme = useTheme();
  const { colors }: { colors: any } = theme;

  const [loading, setLoading] = useState(false);
  const successSheetRef = useRef<RBSheet>(null);

  const user = useUserStore((state) => state.user);
  const { mutateAsync: requestDummyIds, isPending } =
    useRequestDummyIdsMutation();

  const handleRequest = async () => {
    setLoading(true);
    try {
      const response = await requestDummyIds
      ({
        user_id: user?.user_id!,
        requested_count: 10,
      });

      if (response.success) {
        setLoading(false);
        sheetRef.current?.close();
        setTimeout(() => {
          successSheetRef.current?.open();
        }, 500);
      } else {
        console.log("Request failed", response.data.message);
      }
    } catch (error) {
      console.error("Error requesting dummy IDs", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <View
        style={[
          GlobalStyleSheet.container,
          {
            backgroundColor: theme.dark ? "rgba(255,255,255,.1)" : colors.card,
          },
        ]}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingBottom: 15,
            borderBottomWidth: 1,
            marginBottom: 5,
            borderBottomColor: colors.border,
          }}>
          <Text style={{ flex: 1, ...FONTS.h6, color: colors.title }}>
            Request IDs
          </Text>
          <TouchableOpacity
            onPress={() => sheetRef.current.close()}
            style={{
              height: 32,
              width: 32,
              borderRadius: 32,
              backgroundColor: colors.background,
              alignItems: "center",
              justifyContent: "center",
            }}>
            <Feather size={20} color={colors.title} name="x" />
          </TouchableOpacity>
        </View>

        <View style={{ marginBottom: 15, marginTop: 5 }}>
          <Text style={{ ...FONTS.font, color: colors.title, marginBottom: 4 }}>
            Number of ID Requests
          </Text>
          <Input
            value={"10"}
            placeholder={"10"}
            onChangeText={(value) => console.log(value)}
            defaultValue="10"
            disabled={true}
          />
        </View>

        <Button
          onPress={handleRequest}
          title={isPending ? "Please wait..." : "Request Now"}
          text={COLORS.title}
          color={COLORS.secondary}
          disabled={isPending}
        />
      </View>
      <RBSheet
        ref={successSheetRef}
        closeOnDragDown={true}
        height={210}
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
        <SuccessSheet />
      </RBSheet>
    </>
  );
};

export default RequestSheet;
