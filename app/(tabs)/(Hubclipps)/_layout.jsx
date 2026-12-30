import React from "react";
import { Stack } from "expo-router";

// The feed is full-screen video. Posting a clip lives in app/(hubclipPost),
// outside the tabs; HubclippsProvider is in utils/providers so both share it.
export default function HubclippsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#000000" } }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
