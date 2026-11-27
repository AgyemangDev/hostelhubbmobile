import React, { useCallback, useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import LaundryItemRow from "../../components/lists/laundry/LaundryItemRow";
import { Button, EmptyState, PriceBar, SearchField, Skeleton, StepHeader, Text } from "../../components/ui";
import { useLaundryOrder } from "../../context/LaundryOrderContext";
import { getLaundryCatalog } from "../../services/laundry";
import { money } from "../../utils/formatMoney";
import { colors, radius, space } from "../../constants/theme";

const EDGES = ["top", "left", "right"];

/** Step 1: choose what to wash. */
export default function LaundryItems() {
  const router = useRouter();
  const { partner, setPartner, quantities, setQuantity, count, total } = useLaundryOrder();
  const [state, setState] = useState(partner ? "ready" : "loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { partners } = await getLaundryCatalog();
      setPartner(partners?.[0] || null);
      setState(partners?.length ? "ready" : "empty");
    } catch (e) {
      setError(e.message);
      setState("error");
    }
  }, [setPartner]);

  useEffect(() => { if (!partner) load(); }, [partner, load]);

  const items = (partner?.items || []).filter((i) => i.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <SafeAreaView style={styles.screen} edges={EDGES}>
      <StepHeader step={1} total={3} />
      {state === "loading" ? (
        <View style={{ padding: space.md, gap: space.sm }}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} height={60} />)}</View>
      ) : state === "error" ? (
        <EmptyState variant="fill" illustration="error" title="Couldn't load laundry" body={error} action={<Button title="Try again" onPress={load} />} />
      ) : state === "empty" ? (
        <EmptyState variant="fill" icon="shirt-outline" title="Laundry is coming soon" body="We're getting laundry partners ready. Check back shortly." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: space.xl }}
          ListHeaderComponent={
            <View style={{ padding: space.md, gap: space.md }}>
              <View>
                <Text variant="display" accessibilityRole="header">What needs washing?</Text>
                <Text tone="secondary" style={{ marginTop: 4 }}>Add your items. Prices include washing, pickup and delivery.</Text>
              </View>
              <View style={styles.partner}>
                <View style={styles.partnerIcon}><Ionicons name="bicycle-outline" size={22} color={colors.brand} /></View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">Free pickup and delivery</Text>
                  <Text variant="caption" tone="secondary">For KNUST campus students only. We collect from your hall or hostel and bring it back clean.</Text>
                </View>
              </View>
              <SearchField placeholder="Search items, e.g. jeans" value={query} onChangeText={setQuery} />
            </View>
          }
          renderItem={({ item, index }) => (
            <LaundryItemRow item={item} quantity={quantities[item.id] || 0} onChange={(q) => setQuantity(item.id, q)} last={index === items.length - 1} />
          )}
          ListEmptyComponent={<Text tone="secondary" style={{ padding: space.md }}>No items match &quot;{query}&quot;.</Text>}
        />
      )}
      {state === "ready" && (
        <PriceBar
          amount={money(total)}
          caption={count ? `${count} item${count === 1 ? "" : "s"}` : "Add items to continue"}
          action={<Button title="Continue" disabled={!count} onPress={() => router.push("/laundry/pickup")} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  partner: { flexDirection: "row", alignItems: "center", gap: space.sm, padding: space.md, borderRadius: radius.lg, backgroundColor: colors.brandSoft },
  partnerIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
});
