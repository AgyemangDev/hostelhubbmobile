import React from "react";
import { ImageBackground, ScrollView, Share, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button, FeatureCard, Notice, PriceBar, ScreenHeader, Section, TermsLink, Text, Timeline } from "../../components/ui";
import { AGENT_EARNING, AGENT_PERKS, AGENT_RULES, AGENT_SHARE_MESSAGE, AGENT_STEPS, HUBCLIP_TERMS_URL } from "../../constants/agentProgram";
import { colors, radius, space } from "../../constants/theme";

/** What a campus agent does, and the way in. */
export default function BecomeAgent() {
  const invite = () => Share.share({ message: AGENT_SHARE_MESSAGE }).catch(() => {});

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader title="Become an agent" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <ImageBackground source={require("../../assets/images/promos/room-tour.jpg")} style={styles.hero} imageStyle={styles.heroImage} resizeMode="cover">
          <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.7)"]} style={[StyleSheet.absoluteFill, styles.heroImage]} />
          <Text variant="label" style={styles.heroEyebrow}>CAMPUS AGENTS</Text>
          <Text variant="display" style={styles.heroTitle}>Get paid as a campus agent</Text>
          <Text style={styles.heroBody}>Post room tours around your school. Students book, you get paid.</Text>
        </ImageBackground>

        <View style={styles.perks}>
          {AGENT_PERKS.map((p) => (
            <FeatureCard key={p.title} icon={p.icon} title={p.title} body={p.body} />
          ))}
        </View>

        <Section title="How it works">
          <Timeline variant="guide" steps={AGENT_STEPS} />
        </Section>

        <Section title="How agents earn">
          <Notice tone="info" icon="wallet-outline">{AGENT_EARNING}</Notice>
          <TermsLink link={HUBCLIP_TERMS_URL} text="Fees and payouts are in the Hubclips terms" />
        </Section>

        <Section title="The rules">
          <Notice tone="success" title="Keep everything on HostelHubb">
            {AGENT_RULES.join(" ")}
          </Notice>
        </Section>

        <Button title="Invite a friend at another school" variant="secondary" icon="share-social-outline" onPress={invite} />
      </ScrollView>
      <PriceBar action={<Button title="Set up my agent profile" onPress={() => router.push({ pathname: "/hubclips/agent-profile", params: { next: "post" } })} />} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.md, gap: space.xl, paddingBottom: space.xxl },
  hero: { height: 240, justifyContent: "flex-end", padding: space.lg, gap: space.xxs },
  heroImage: { borderRadius: radius.xl },
  heroEyebrow: { color: "rgba(255,255,255,0.85)", letterSpacing: 1 },
  heroTitle: { color: "#FFFFFF" },
  heroBody: { color: "rgba(255,255,255,0.9)" },
  perks: { gap: space.sm },
});
