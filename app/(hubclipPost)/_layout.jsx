import React from "react";
import { Stack } from "expo-router";
import { colors } from "../../constants/theme";

// Posting a Hubclip: its own stack above the tabs, so the tab bar is hidden
// while someone fills in the steps. The draft lives in HubclippsProvider
// (utils/providers), shared with the feed. Each step draws its own StepHeader.
export default function HubclipPostLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
      <Stack.Screen name="IntroductionScreen" />
      <Stack.Screen name="AccommodationInfoScreen" />
      <Stack.Screen name="ManagerInfoScreen" />
      <Stack.Screen name="MediaScreen" />
      <Stack.Screen name="Preview" />
      <Stack.Screen name="Submitted" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
