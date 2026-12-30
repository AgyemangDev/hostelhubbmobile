import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, Icon, Text } from "../../ui";
import AskSomeoneToPayButton from "../../buttons/payments/AskSomeoneToPayButton";
import { space } from "../../../constants/theme";

/**
 * "Can't pay right now?" — the pay-for-me option, explained, under a
 * checkout. Same props as AskSomeoneToPayButton.
 */
export default function PayForMeCard({ what = "order", ...buttonProps }) {
  return (
    <Card style={{ gap: space.sm }}>
      <View style={styles.head}>
        <Icon name="people-outline" size={22} tone="brand" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">Someone else paying?</Text>
          <Text variant="caption" tone="secondary">
            Send a secure link to a parent, guardian or sponsor. They pay with mobile money or card, and your {what} is confirmed the moment they do.
          </Text>
        </View>
      </View>
      <AskSomeoneToPayButton {...buttonProps} />
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", gap: space.sm, alignItems: "flex-start" },
});
