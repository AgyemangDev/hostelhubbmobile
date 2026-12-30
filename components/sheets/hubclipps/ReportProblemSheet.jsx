import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Sheet, Text, TextField } from "../../ui";
import { space } from "../../../constants/theme";

/** Tells HostelHubb something went wrong with a clip booking; the payment stays held. */
export default function ReportProblemSheet({ visible, onClose, onSubmit, busy }) {
  const [text, setText] = useState("");
  const ok = text.trim().length >= 10;
  return (
    <Sheet
      visible={visible}
      onClose={() => !busy && onClose()}
      title="Report a problem"
      footer={
        <View style={styles.row}>
          <Button title="Cancel" variant="secondary" onPress={onClose} disabled={busy} style={{ flex: 1 }} />
          <Button title="Send" onPress={() => onSubmit(text.trim())} loading={busy} disabled={!ok} style={{ flex: 1.3 }} />
        </View>
      }
    >
      <View style={{ gap: space.sm }}>
        <Text tone="secondary">
          We keep holding your payment while HostelHubb looks into it, and nobody is paid until it's sorted.
        </Text>
        <TextField
          label="What happened?"
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
          placeholder="e.g. The room isn't the one in the video, or I couldn't get the keys"
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.sm },
});
