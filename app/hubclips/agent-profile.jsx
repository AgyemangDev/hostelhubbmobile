import React, { useContext, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Button, KeyboardView, Notice, PriceBar, ScreenHeader, SelectField, Skeleton, Text, TextField } from "../../components/ui";
import { UserContext } from "../../context/UserContext";
import { institutions } from "../../assets/data/data";
import market from "../../services/hubclipsMarket";
import { colors, space } from "../../constants/theme";

/** An agent's profile: what students see, plus a private phone for HostelHubb. */
export default function AgentProfile() {
  const { next } = useLocalSearchParams();
  const { userInfo } = useContext(UserContext);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    market
      .myAgentProfile()
      .then((p) => {
        setIsNew(!p);
        setForm({
          display_name: p?.display_name || [userInfo?.first_name, userInfo?.last_name].filter(Boolean).join(" "),
          bio: p?.bio || "",
          institution: p?.institution || userInfo?.institution || "",
          phone: p?.phone || userInfo?.phone_number || "",
        });
      })
      .catch((e) => {
        Alert.alert("Couldn't load your profile", e.message);
        setForm({ display_name: "", bio: "", institution: "", phone: "" });
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      await market.saveAgentProfile(form);
      if (next === "post") router.replace("/AccommodationInfoScreen");
      else router.back();
    } catch (e) {
      Alert.alert("Not saved", e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader title={isNew ? "Become an agent" : "Agent profile"} onBack={() => router.back()} />
      <KeyboardView>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {form === null ? (
            [0, 1, 2].map((i) => <Skeleton key={i} height={64} radius={12} />)
          ) : (
            <>
              {isNew ? (
                <Notice tone="info" title="How agents earn">
                  Post rooms you can show students and add your profit to the hostel's price. HostelHubb keeps 2.5% of the listed price from your profit, and pays the rest into your wallet after the student moves in.
                </Notice>
              ) : null}
              <TextField label="Name students see" value={form.display_name} onChangeText={(v) => set("display_name", v)} autoCapitalize="words" placeholder="e.g. Kofi Rooms KNUST" />
              <TextField label="About you (optional)" value={form.bio} onChangeText={(v) => set("bio", v)} multiline maxLength={400} placeholder="Areas you cover, how long you've helped students find rooms" />
              <SelectField label="School you work around" sheetTitle="Which school?" value={form.institution} options={institutions.map((i) => i.label)} onChange={(v) => set("institution", v)} />
              <TextField label="Your phone number" value={form.phone} onChangeText={(v) => set("phone", v.replace(/[^0-9+]/g, ""))} keyboardType="phone-pad" placeholder="024 000 0000" hint="Only HostelHubb sees this. Students reach you through in-app chat." />
              <Text variant="caption" tone="secondary">
                Deal only through HostelHubb. Asking students to pay you directly gets a profile suspended.
              </Text>
            </>
          )}
        </ScrollView>
        <PriceBar action={<Button title={isNew ? "Create profile" : "Save"} onPress={save} loading={saving} disabled={!form} />} />
      </KeyboardView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
});
