import React, { useContext } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "expo-router";
import * as Updates from "expo-updates";
import { UserContext } from "../../../context/UserContext";
import LogoutButton from "../../../components/buttons/profile/LogoutButton";
import DeleteAccountButton from "../../../components/buttons/profile/DeleteAccountButton";
import ProfileLinkItem from "../../../components/lists/profile/ProfileLinkItem";
import ReferralShareCard from "../../../components/cards/referral/ReferralShareCard";
import ProfileHero from "../../../components/headers/profile/ProfileHero";
import QuickActions from "../../../components/cards/profile/QuickActions";
import NoAccountPrompt from "../../../components/feedback/auth/NoAccountPrompt";
import { Card, Text } from "../../../components/ui";
import { versionLabel } from "../../../utils/appStore";
import { colors, space } from "../../../constants/theme";

const QUICK_ACTIONS = [
  { icon: "chatbubbles-outline", label: "Messages", href: "/messages" },
  { icon: "videocam-outline", label: "My Hubclips", href: "/hubclips/requests" },
  { icon: "notifications-outline", label: "Alerts", href: "/NotificationScreen" },
  { icon: "construct-outline", label: "Reported", href: "/complaints" },
];

const ACCOUNT_LINKS = [
  { icon: "person-circle-outline", label: "Personal info", route: "personalInfo" },
  { icon: "cash-outline", label: "Transactions & rewards", route: "transactions" },
];

const EARN_LINKS = [
  { icon: "gift-outline", label: "Referral program", route: "referralInfo" },
  { icon: "videocam-outline", label: "Become a campus agent", href: "/hubclips/become-agent" },
  { icon: "briefcase-outline", label: "My agent profile", href: "/hubclips/agent-profile" },
];

const LEARN_LINKS = [
  { icon: "book-outline", label: "How HostelHubb works", route: "howHostelHubbWorks" },
  { icon: "help-circle-outline", label: "About us", link: "https://hostelhubb.com" },
];

function LinkGroup({ title, items, onNavigate }) {
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="caption" tone="secondary" style={styles.groupTitle}>{title}</Text>
      <Card style={styles.group}>
        {items.map((item, i) => (
          <ProfileLinkItem key={item.label} {...item} last={i === items.length - 1} onNavigate={onNavigate} />
        ))}
      </Card>
    </View>
  );
}

const Profile = () => {
  const { userInfo } = useContext(UserContext);
  const navigation = useNavigation();

  if (!userInfo) {
    return (
      <View style={{ flex: 1 }}>
        <NoAccountPrompt />
      </View>
    );
  }

  const joined = userInfo.created_at
    ? new Date(userInfo.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  return (
    // Bottom edge is left to the tab bar.
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle} accessibilityRole="header">Profile</Text>

        <ProfileHero
          firstName={userInfo.first_name}
          surname={userInfo.surname}
          email={userInfo.email}
          joined={joined}
          onEdit={() => navigation.navigate("personalInfo")}
        />

        <QuickActions items={QUICK_ACTIONS} />

        <ReferralShareCard code={userInfo.referral_code} onLearnMore={() => navigation.navigate("referralInfo")} />

        <LinkGroup title="ACCOUNT" items={ACCOUNT_LINKS} onNavigate={navigation.navigate} />
        <LinkGroup title="EARN WITH HOSTELHUBB" items={EARN_LINKS} onNavigate={navigation.navigate} />
        <LinkGroup title="HELP" items={LEARN_LINKS} onNavigate={navigation.navigate} />

        <View style={styles.footer}>
          <View style={styles.footerButtons}>
            <LogoutButton />
            <DeleteAccountButton userId={userInfo.id} />
          </View>
          <Text variant="caption" tone="secondary" style={styles.version}>
            App v{versionLabel() ?? "—"}
            {" · "}
            {Updates.isEmbeddedLaunch ? "Built-in bundle" : `OTA ${Updates.updateId?.slice(0, 8) ?? "unknown"}`}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space.lg, paddingTop: space.xs, paddingBottom: space.xxxl, gap: space.lg },
  screenTitle: { fontSize: 28, lineHeight: 34, fontWeight: "800", letterSpacing: -0.3, color: colors.text },
  groupTitle: { fontWeight: "700", letterSpacing: 1, paddingHorizontal: 2 },
  group: { paddingVertical: 0 },
  footer: { gap: space.sm, paddingTop: space.sm },
  footerButtons: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  version: { textAlign: "center", fontSize: 11, marginTop: space.xs },
});
