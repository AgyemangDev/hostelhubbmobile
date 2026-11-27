import React, { useCallback, useState } from "react";
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Button, Card, DetailRow, EmptyState, ScreenHeader, Skeleton, StatusPill, Text, Timeline } from "../../../components/ui";
import { confirmLaundryStatus, getLaundryOrder } from "../../../services/laundry";
import { LAUNDRY_FLOW, LAUNDRY_STATUS_TONE, windowLabel } from "../../../constants/laundry";
import { money } from "../../../utils/formatMoney";
import { colors, space } from "../../../constants/theme";

const EDGES = ["top", "left", "right"];
const STUDENT_ACTIONS = {
  picked_up: { title: "I've handed my clothes over", confirm: "Confirm the laundry has collected your clothes?" },
  delivered: { title: "I've received my clothes", confirm: "Confirm you've received your clean clothes?" },
};

/** A laundry order: progress, details, and the student's confirm buttons. */
export default function LaundryOrder() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const { order: o } = await getLaundryOrder(id);
      setOrder(o);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const act = (status) => {
    Alert.alert(STUDENT_ACTIONS[status].title, STUDENT_ACTIONS[status].confirm, [
      { text: "Not yet", style: "cancel" },
      {
        text: "Yes, confirm",
        onPress: async () => {
          setBusy(status);
          try {
            await confirmLaundryStatus(id, status);
          } catch (e) {
            Alert.alert("Couldn't update", e.message);
          } finally {
            setBusy("");
            load();
          }
        },
      },
    ]);
  };

  const at = order ? LAUNDRY_FLOW.findIndex((s) => s.status === order.status) : -1;
  const steps = LAUNDRY_FLOW.map((s, i) => ({
    title: s.title,
    subtitle: s.subtitle,
    state: order?.status === "delivered" || i < at ? "done" : i === at ? "current" : "todo",
  }));
  const actions = (order?.allowed_next || []).filter((n) => STUDENT_ACTIONS[n.status]);
  const partner = order?.partner;

  return (
    <SafeAreaView style={styles.screen} edges={EDGES}>
      <ScreenHeader title={order ? `Laundry · ${order.order_number}` : "Laundry order"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/(bookings)"))} />
      {!order && !error ? (
        <View style={{ padding: space.md, gap: space.sm }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={110} />)}</View>
      ) : !order ? (
        <EmptyState variant="fill" illustration="error" title="Couldn't load this order" body={error} action={<Button title="Try again" onPress={load} />} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={colors.brand} />}
        >
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text variant="title">{order.status_label}</Text>
              <Text tone="secondary">{order.item_count} item{order.item_count === 1 ? "" : "s"} · {money(order.total_amount)} paid</Text>
            </View>
            <StatusPill label={order.status_label} tone={LAUNDRY_STATUS_TONE[order.status]} />
          </View>

          {actions.map((a) => (
            <Button key={a.status} title={STUDENT_ACTIONS[a.status].title} icon="checkmark-circle-outline" loading={busy === a.status} disabled={!!busy} onPress={() => act(a.status)} />
          ))}

          {order.status === "cancelled" ? (
            <Card variant="sunken"><Text>This order was cancelled. Contact HostelHubb support about your refund.</Text></Card>
          ) : (
            <Card><Timeline steps={steps} /></Card>
          )}

          <Card>
            <View style={{ gap: space.md }}>
              <DetailRow variant="stacked" label="PICKUP" value={`${new Date(`${order.pickup_date}T00:00:00`).toLocaleDateString("en-GH", { weekday: "long", day: "numeric", month: "short" })}, ${windowLabel(order.pickup_window)}`} />
              <DetailRow variant="stacked" label="PICK UP FROM" value={order.pickup_location} />
              <DetailRow variant="stacked" label="DELIVER TO" value={order.delivery_location} />
              <DetailRow variant="stacked" label="CONTACT" value={order.contact_phone} />
              {order.notes ? <DetailRow variant="stacked" label="NOTE" value={order.notes} /> : null}
            </View>
          </Card>

          <Card>
            <Text variant="label" tone="secondary">ITEMS</Text>
            <View style={{ gap: 6, marginTop: space.sm }}>
              {(order.items || []).map((i) => (
                <View key={i.id} style={styles.line}>
                  <Text>{i.name} × {i.quantity}</Text>
                  <Text>{money(i.line_total)}</Text>
                </View>
              ))}
              <View style={[styles.line, styles.total]}>
                <Text variant="bodyStrong">Total paid</Text>
                <Text variant="price">{money(order.total_amount)}</Text>
              </View>
            </View>
          </Card>

          {partner ? (
            <Card>
              <Text variant="bodyStrong">Need help with this order?</Text>
              <Text tone="secondary" style={{ marginTop: 2 }}>Talk to the laundry team directly.</Text>
              <View style={styles.contact}>
                {partner.phone ? <Button size="sm" variant="secondary" icon="call-outline" title="Call" onPress={() => Linking.openURL(`tel:${partner.phone}`)} style={{ flex: 1 }} /> : null}
                {partner.whatsapp ? <Button size="sm" variant="whatsapp" icon="logo-whatsapp" title="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${String(partner.whatsapp).replace(/^0/, "233").replace(/\D/g, "")}`)} style={{ flex: 1 }} /> : null}
              </View>
            </Card>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { padding: space.md, gap: space.md, paddingBottom: space.xxl },
  head: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  line: { flexDirection: "row", justifyContent: "space-between" },
  total: { marginTop: space.xs, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  contact: { flexDirection: "row", gap: space.sm, marginTop: space.md },
});
