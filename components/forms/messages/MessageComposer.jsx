import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { IconButton, TextField } from "../../ui";
import { colors, space } from "../../../constants/theme";

/** Text box and send button at the bottom of a chat. */
export default function MessageComposer({ onSend, sending }) {
  const [text, setText] = useState("");
  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    const ok = await onSend(body);
    if (ok !== false) setText("");
  };
  return (
    <View style={styles.bar}>
      <TextField
        variant="filled"
        value={text}
        onChangeText={setText}
        placeholder="Message"
        multiline
        maxLength={2000}
        style={{ flex: 1 }}
        accessibilityLabel="Message"
      />
      <IconButton icon="arrow-up" variant="tonal" accessibilityLabel="Send" onPress={send} disabled={!text.trim() || sending} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "flex-end", gap: space.xs, paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, backgroundColor: colors.surface },
});
