import React, { useContext, useCallback, useState } from "react";
import { View } from "react-native";
import AllBookings from "./AllBookings";
import PaidBookings from "./PaidBookings";
import { UserContext } from "../../../context/UserContext";
import { useBookingsContext } from "../../../context/BookingsContext";
import NoAccountPrompt from "../../../components/feedback/auth/NoAccountPrompt";
import { TabPanels } from "../../../components/ui";
import { useLocalSearchParams } from "expo-router";
import LaundryOrdersList from "../../../components/lists/laundry/LaundryOrdersList";

const Index = ({ navigation }) => {
  const { userInfo } = useContext(UserContext);
  const { refetch } = useBookingsContext();
  const [refreshing, setRefreshing] = useState(false);
  const { tab } = useLocalSearchParams();

  // Refetching only happens via pull-to-refresh now (onRefresh below) — a
  // useFocusEffect here used to silently refetch every time this screen
  // regained focus (e.g. coming back from PayNow), which the bookings list
  // doesn't need and just added an extra request/flash on every navigation.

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
    {
      id: "all",
      label: "All Bookings",
      content: <AllBookings navigation={navigation} refreshing={refreshing} onRefresh={onRefresh} />,
    },
    {
      id: "paid",
      label: "Paid Bookings",
      content: <PaidBookings navigation={navigation} refreshing={refreshing} onRefresh={onRefresh} />,
    },
    {
      id: "laundry",
      label: "Laundry",
      content: <LaundryOrdersList />,
    },
  ];

  return (
    <View style={{ flex: 1 }}>
      <TabPanels key={tab || "all"} tabs={tabs} initialTab={tab === "laundry" ? "laundry" : "all"} />
    </View>
  );
};

export default Index;