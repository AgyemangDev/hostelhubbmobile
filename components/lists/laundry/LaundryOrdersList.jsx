import React, { useCallback, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import LaundryOrderCard from "../../cards/laundry/LaundryOrderCard";
import { Button, EmptyState, Notice, Skeleton } from "../../ui";
import { getLaundryOrders } from "../../../services/laundry";
import { colors, space } from "../../../constants/theme";

/** The student's laundry orders (Bookings → Laundry). */
export default function LaundryOrdersList() {
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { orders: list } = await getLaundryOrders();
      setOrders(list || []);
      setError("");
    } catch (e) {
      setError(e.message);
      setOrders((o) => o || []);
    }
  }, []);

  // Statuses change while the student is away (pickup, washing...), so refresh on focus.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (orders === null) {
    return <View style={{ padding: space.md, gap: space.sm }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={96} />)}</View>;
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: space.md, gap: space.sm, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />}
      ListHeaderComponent={error ? <Notice tone="danger">{error}</Notice> : null}
      renderItem={({ item }) => <LaundryOrderCard order={item} onPress={() => router.push(`/laundry/orders/${item.id}`)} />}
      ListEmptyComponent={
        <EmptyState
          icon="shirt-outline"
          title="No laundry orders yet"
          body="Choose your items, pay, and we pick up and deliver your clean clothes."
          action={<Button title="Start a laundry order" onPress={() => router.push("/laundry")} />}
        />
      }
    />
  );
}
