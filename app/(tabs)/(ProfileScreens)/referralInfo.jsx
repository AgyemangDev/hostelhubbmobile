import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Share, StyleSheet, View } from "react-native";
import { UserContext } from "../../../context/UserContext";
import API_BASE_URL from "../../../utils/api/api";
import ReferralHero from "../../../components/banners/referral/ReferralHero";
import EarningsList from "../../../components/lists/referral/EarningsList";
import HostsList from "../../../components/lists/referral/HostsList";
import { Button, Card, Icon, Section, Tabs, Text, Timeline } from "../../../components/ui";
import { shareReferral } from "../../../utils/referralShare";
import { HOST_REFERRAL, REFERRAL_STEPS } from "../../../constants/referralProgram";
import { colors, radius, space } from "../../../constants/theme";

const TABS = [
  { value: "earnings", label: "Earnings" },
  { value: "hosts", label: "Hosts" },
];

/** The referral programme: your code, how it works, and what it has earned. */
export default function ReferralProgram() {
  const { userInfo, user } = useContext(UserContext);
  const code = userInfo?.referral_code;

  const [tab, setTab] = useState("earnings");
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState([]);
  const [hosts, setHosts] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    user
      .getIdToken(false)
      .then((token) => fetch(`${API_BASE_URL}/api/referral/earnings`, { headers: { Authorization: `Bearer ${token}` } }))
      .then((r) => r.json())
      .then((data) => {
        setEarnings(data.earnings || []);
        setHosts(data.hosts || []);
        setTotal(data.total || 0);
      })
      .catch((err) => console.error("Referral fetch failed:", err))
      .finally(() => setLoading(false));
  }, [user]);

  const shareWithHost = () => Share.share({ message: HOST_REFERRAL.share(code) }).catch(() => {});

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ReferralHero referralCode={code} total={total} rewards={earnings.length} hostsCount={hosts.length} onShare={() => shareReferral(code)} />

      <Section title="How it works">
        <Timeline variant="guide" steps={REFERRAL_STEPS} />
      </Section>

      <Card style={styles.host}>
        <View style={styles.hostIcon}>
          <Icon name="business-outline" size={20} tone="brand" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{HOST_REFERRAL.title}</Text>
          <Text variant="caption" tone="secondary">{HOST_REFERRAL.body}</Text>
          {code ? <Button title="Share with a hostel owner" variant="ghost" size="sm" compact icon="share-social-outline" onPress={shareWithHost} style={styles.hostButton} /> : null}
        </View>
      </Card>

      <View style={{ gap: space.sm }}>
        <Tabs variant="segmented" stretch options={TABS} value={tab} onChange={setTab} />
        {loading ? (
          <ActivityIndicator color={colors.brand} style={{ marginTop: space.xl }} />
        ) : tab === "earnings" ? (
          <EarningsList earnings={earnings} />
        ) : (
          <HostsList hosts={hosts} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: space.md, gap: space.xl, paddingBottom: space.xxxl },
  host: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  hostIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" },
  hostButton: { alignSelf: "flex-start", marginLeft: -8, marginTop: 2 },
});
