import React, { useCallback, useContext, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { UserContext } from "../../../context/UserContext";
import { useBookingsContext } from "../../../context/BookingsContext";
import NoAccountPrompt from "../../../components/feedback/auth/NoAccountPrompt";
import { TabPanels } from "../../../components/ui";
import TripsList from "../../../components/lists/bookings/TripsList";
import LaundryOrdersList from "../../../components/lists/laundry/LaundryOrdersList";
import { colors } from "../../../constants/theme";

/** Bookings tab: hostel, storage and bus bookings, and laundry orders. */
export default function Bookings() {
  const { userInfo } = useContext(UserContext);
  const { refetch } = useBookingsContext();
  const [refreshing, setRefreshing] = useState(false);
  const { tab } = useLocalSearchParams();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  if (!userInfo) {
    return (
      <View style={{ flex: 1 }}>
        <NoAccountPrompt message="Sign in to view your bookings" />
      </View>
    );
  }

  const tabs = [
    { id: "bookings", label: "Bookings", content: <TripsList refreshing={refreshing} onRefresh={onRefresh} /> },
    { id: "laundry", label: "Laundry", content: <LaundryOrdersList /> },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TabPanels key={tab || "bookings"} tabs={tabs} initialTab={tab === "laundry" ? "laundry" : "bookings"} />
    </View>
  );
}
