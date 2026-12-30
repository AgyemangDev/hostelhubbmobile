import React, { useContext, useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet, View } from "react-native";
import Text from "../../components/ui/typography/BaseText";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Button, CheckboxRow, Eyebrow, FadeIn, IconButton, PriceBar } from "../../components/ui";
import { colors, radius, space, type } from "../../constants/theme";
import { HUBCLIP_TERMS_URL } from "../../constants/agentProgram";
import PosterKindCard from "../../components/cards/hubclipps/PosterKindCard";
import { AddHubclippsContext } from "../../context/AddHubclippsContext";
import market from "../../services/hubclipsMarket";

const KINDS = [
  {
    kind: "student",
    icon: "home-outline",
    title: "I'm moving out of my room",
    body: "Pass your room on to another student. You're paid into your HostelHubb wallet as soon as they pay.",
  },
  {
    kind: "agent",
    icon: "briefcase-outline",
    title: "I'm an agent",
    body: "Post room tours around your campus and get paid when students book. You need an agent profile first.",
  },
];

const TERMS_URL = HUBCLIP_TERMS_URL;

const REASONS = [
  { icon: "people-outline", title: "Seen by verified students", body: "Shown to students at your school who are looking right now." },
  { icon: "shield-checkmark-outline", title: "Checked before it goes live", body: "Our team reviews every clip, usually within a day." },
  { icon: "swap-horizontal-outline", title: "We guide the handover", body: "From the first request to keys changing hands." },
];

// PriceBar pads the bottom inset itself; padding it here too doubled the gap on iOS.
const SCREEN_EDGES = ["top", "left", "right"];

export default function IntroductionScreen() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [checking, setChecking] = useState(false);
  const { draft, setDraft } = useContext(AddHubclippsContext);
  const kind = draft.poster_kind === "agent" ? "agent" : "student";

  const start = async () => {
    if (kind !== "agent") return router.push("/AccommodationInfoScreen");
    setChecking(true);
    try {
      const profile = await market.myAgentProfile();
      if (!profile) return router.push({ pathname: "/hubclips/agent-profile", params: { next: "post" } });
      if (profile.status !== "active") {
        Alert.alert("Agent profile paused", "Your agent profile isn't active right now. Contact HostelHubb support.");
        return;
      }
      router.push("/AccommodationInfoScreen");
    } catch (e) {
      Alert.alert("Couldn't check your profile", e.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={SCREEN_EDGES}>
      <View style={styles.top}>
        <IconButton icon="close" accessibilityLabel="Close" onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <FadeIn style={{ gap: space.xs }}>
          <Eyebrow>HUBCLIPS · POST A ROOM</Eyebrow>
          <Text style={styles.title} accessibilityRole="header">Post a room students can book.</Text>
          <Text style={[type.body, { color: colors.textSecondary }]}>
            Post a short video tour. Students near your campus book and pay through HostelHubb, and we handle the rest.
          </Text>
        </FadeIn>

        <FadeIn delay={40} style={{ gap: space.sm }}>
          <Text style={type.bodyStrong}>Who's posting?</Text>
          {KINDS.map((k) => (
            <PosterKindCard
              key={k.kind}
              icon={k.icon}
              title={k.title}
              body={k.body}
              selected={kind === k.kind}
              onPress={() => setDraft({ ...draft, poster_kind: k.kind, poster_type: k.kind })}
            />
          ))}
          <Button title="My clips and requests" variant="ghost" onPress={() => router.push("/hubclips/requests")} />
        </FadeIn>

        <FadeIn delay={80} style={{ gap: space.lg }}>
          {REASONS.map((r) => (
            <View key={r.title} style={styles.reason}>
              <View style={styles.reasonIcon}>
                <Ionicons name={r.icon} size={20} color={colors.text} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={type.bodyStrong}>{r.title}</Text>
                <Text style={[type.caption, { color: colors.textSecondary }]}>{r.body}</Text>
              </View>
            </View>
          ))}
        </FadeIn>
      </ScrollView>

      <PriceBar>
        <View style={{ flex: 1, gap: space.sm }}>
          <CheckboxRow
            checked={agreed}
            onChange={setAgreed}
            label={
              <Text style={[type.caption, { color: colors.text }]}>
                I have the right to offer this room and agree to the{" "}
                <Text style={{ fontWeight: "700", textDecorationLine: "underline" }} onPress={() => Linking.openURL(TERMS_URL)}>
                  Hubclips listing terms
                </Text>
                .
              </Text>
            }
          />
          <Button title="Get started" disabled={!agreed} loading={checking} onPress={start} />
        </View>
      </PriceBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  top: { paddingHorizontal: space.xs, paddingTop: space.xxs },
  scroll: { padding: space.lg, paddingTop: space.xs, gap: space.xxl, paddingBottom: space.xxl },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.5, color: colors.text },
  reason: { flexDirection: "row", gap: space.sm + 2, alignItems: "flex-start" },
  reasonIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.fill, alignItems: "center", justifyContent: "center" },
  agree: { flexDirection: "row", gap: space.sm, alignItems: "flex-start", minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center", marginTop: 1 },
  boxOn: { backgroundColor: colors.text, borderColor: colors.text },
});
