import React from "react";
import { StyleSheet, View } from "react-native";
import { Chip, TextField, Text } from "../../ui";
import { space } from "../../../constants/theme";

const PROVIDERS = {
  mobile_money: ["MTN", "Telecel", "AirtelTigo"],
  bank: ["GCB", "Ecobank", "Fidelity", "Stanbic", "Absa", "CalBank", "Other"],
};

/** Where HostelHubb pays the hostel for an agent's booking. */
export default function PayoutFields({ payout, onChange }) {
  const p = payout || {};
  const set = (key, value) => onChange({ ...p, [key]: value });
  const type = p.type === "bank" ? "bank" : "mobile_money";
  return (
    <View style={styles.wrap}>
      <View style={styles.chips}>
        <Chip label="Mobile money" selected={type === "mobile_money"} onPress={() => onChange({ ...p, type: "mobile_money", provider: "" })} />
        <Chip label="Bank" selected={type === "bank"} onPress={() => onChange({ ...p, type: "bank", provider: "" })} />
      </View>
      <View style={styles.chips}>
        {PROVIDERS[type].map((name) => (
          <Chip key={name} label={name} selected={p.provider === name} onPress={() => set("provider", name)} />
        ))}
      </View>
      <TextField
        label={type === "bank" ? "Account number" : "Mobile money number"}
        value={p.account_number || ""}
        onChangeText={(v) => set("account_number", v.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        placeholder={type === "bank" ? "Account number" : "024 000 0000"}
      />
      <TextField
        label="Name on the account"
        value={p.account_name || ""}
        onChangeText={(v) => set("account_name", v)}
        autoCapitalize="words"
        placeholder="As registered"
      />
      <Text variant="caption" tone="secondary">
        Saved with this hostel, so you won't type it again next time. Other agents never see it.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
});
