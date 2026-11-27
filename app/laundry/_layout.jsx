import React from "react";
import { Stack } from "expo-router";
import { LaundryOrderProvider } from "../../context/LaundryOrderContext";
import { colors } from "../../constants/theme";

// Laundry in three steps: items → pickup and delivery → your details and pay.
export default function LaundryLayout() {
  return (
    <LaundryOrderProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="pickup" />
        <Stack.Screen name="review" />
        <Stack.Screen name="orders/[id]" />
      </Stack>
    </LaundryOrderProvider>
  );
}
