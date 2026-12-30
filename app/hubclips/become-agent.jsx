import React from "react";
import { ScrollView, Share, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button, Card, DetailRow, Divider, FeatureCard, Notice, PriceBar, ScreenHeader, Section, Text, Timeline } from "../../components/ui";
import { AGENT_EXAMPLE, AGENT_PERKS, AGENT_RULES, AGENT_SHARE_URL, AGENT_STEPS } from "../../constants/agentProgram";
import { AGENT_FEE_RATE } from "../../constants/hubclipPricing";
import { money } from "../../utils/formatMoney";
import { colors, space } from "../../constants/theme";

const pct = `${AGENT_FEE_RATE * 100}%`;

/** What being a Hubclips agent means, with a worked example, and the way in. */
export default function BecomeAgent() {
  const invite = () =>
    Share.share({
      message: `Earn from rooms around your campus as a HostelHubb agent. Post room tours, add your profit and get paid through HostelHubb: ${AGENT_SHARE_URL}`,
    }).catch(() => {});

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader title="Become an agent" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text variant="eyebrow" tone="brand">HUBCLIPS AGENTS</Text>
          <Text variant="display">Earn from the rooms you know around campus</Text>
          <Text tone="secondary">
            Students trust students. Show them real rooms near your school, set your profit, and HostelHubb takes care of the booking and the payment.
          </Text>
        </View>

        <View style={styles.perks}>
          {AGENT_PERKS.map((p) => (
            <FeatureCard key={p.title} icon={p.icon} title={p.title} body={p.body} />
          ))}
        </View>

        <Section title="How it works">
          <Timeline variant="guide" steps={AGENT_STEPS} />
        </Section>

        <Section title="What you earn" subtitle="One room, priced the way HostelHubb prices it">
          <Card style={{ gap: space.xs }}>
            <DetailRow label="Hostel's price" value={money(AGENT_EXAMPLE.hostelPrice, { decimals: 0 })} />
            <DetailRow label="Your profit" value={`+ ${money(AGENT_EXAMPLE.profit, { decimals: 0 })}`} />
            <DetailRow label="Students see" value={money(AGENT_EXAMPLE.studentPays, { decimals: 0 })} />
            <Divider />
            <DetailRow label={`HostelHubb's ${pct} from your profit`} value={`− ${money(AGENT_EXAMPLE.agentFee, { decimals: 0 })}`} />
            <DetailRow label="You keep" value={money(AGENT_EXAMPLE.agentNet, { decimals: 0 })} valueStyle={styles.keep} />
          </Card>
          <Text variant="caption" tone="secondary">
            Students pay {pct} on top of your price and you give {pct} of it from your profit. The hostel is paid as soon as the student pays; your profit goes to your HostelHubb wallet once they move in.
          </Text>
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
  hero: { gap: space.xs },
  perks: { gap: space.sm },
  keep: { color: colors.brand },
});
