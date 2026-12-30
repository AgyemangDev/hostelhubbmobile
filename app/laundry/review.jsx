import React, { useContext, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import LaundrySummaryCard from "../../components/cards/laundry/LaundrySummaryCard";
import { Button, Card, KeyboardView, Notice, PriceBar, StepHeader, Text, TextField } from "../../components/ui";
import { useLaundryOrder } from "../../context/LaundryOrderContext";
import { UserContext } from "../../context/UserContext";
import { initiatePayment } from "../../services/paymentService";
import PayForMeCard from "../../components/cards/payments/PayForMeCard";
import { usePaymentConfirmation } from "../../hooks/usePaymentConfirmation";
import { contactErrors, hasErrors } from "../../constants/laundryValidation";
import { money } from "../../utils/formatMoney";
import { colors, space } from "../../constants/theme";

const EDGES = ["top", "left", "right"];

/** Step 3: contact details, a last look at the order, and payment. */
export default function LaundryReview() {
  const router = useRouter();
  const { user, userInfo } = useContext(UserContext);
  const { partner, items, count, total, details, setDetails, reset } = useLaundryOrder();
  const { confirm, busy } = usePaymentConfirmation();
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);
  const errors = contactErrors(details);
  const name = [userInfo?.first_name, userInfo?.surname].filter(Boolean).join(" ");

  // Start with the phone number on the student's profile.
  useEffect(() => {
    if (!details.phone && userInfo?.phone_number) setDetails({ phone: userInfo.phone_number });
  }, [userInfo?.phone_number]); // eslint-disable-line react-hooks/exhaustive-deps

  const orderPayload = () => ({
    partnerId: partner?.id,
    items: items.map(({ id, quantity }) => ({ id, quantity })),
    pickupLocation: details.pickup.trim(),
    deliveryLocation: (details.sameDelivery ? details.pickup : details.delivery).trim(),
    contactPhone: details.phone.replace(/\s+/g, ""),
    pickupDate: details.date,
    pickupWindow: details.window,
    notes: details.notes.trim() || undefined,
  });

  const pay = async () => {
    setTried(true);
    if (hasErrors(errors)) return;
    if (!user) return Alert.alert("Sign in needed", "Sign in to place a laundry order.");
    try {
      setLoading(true);
      const { authorization_url, reference } = await initiatePayment({
        user,
        type: "laundry",
        payload: orderPayload(),
      });
      const result = await confirm({ authorization_url, reference });
      if (result === "success") {
        reset();
        Alert.alert("Order placed", "Your laundry is paid. Follow it in Bookings → Laundry.");
        router.replace("/(tabs)/(bookings)?tab=laundry");
      }
    } catch (e) {
      Alert.alert("Payment error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={EDGES}>
      <StepHeader step={3} total={3} />
      <KeyboardView>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View>
            <Text variant="display" accessibilityRole="header">Your details</Text>
            <Text tone="secondary" style={{ marginTop: 4 }}>So the laundry can reach you on pickup and delivery day.</Text>
          </View>

          <Card>
            <View style={{ gap: space.md }}>
              {name ? (
                <View>
                  <Text variant="label" tone="secondary">NAME</Text>
                  <Text variant="bodyStrong" style={{ marginTop: 2 }}>{name}</Text>
                </View>
              ) : null}
              <TextField
                label="Phone number"
                placeholder="0241234567"
                keyboardType="phone-pad"
                value={details.phone}
                onChangeText={(phone) => setDetails({ phone })}
                error={tried && errors.phone}
                hint="We'll call this number when we arrive"
                left={<TextField.Icon icon="phone-outline" />}
              />
              <TextField
                label="Note for the laundry (optional)"
                placeholder="e.g. Call when you arrive, separate whites"
                value={details.notes}
                onChangeText={(notes) => setDetails({ notes })}
                multiline
                maxLength={300}
              />
            </View>
          </Card>

          <Text variant="heading">Review your order</Text>
          <LaundrySummaryCard
            partnerName={partner?.name}
            items={items}
            total={total}
            details={details}
            onEditItems={() => router.navigate("/laundry")}
            onEditPickup={() => router.navigate("/laundry/pickup")}
          />
          <Notice tone="success" icon="shield-checkmark-outline">Pickup and delivery are free. You can confirm pickup and delivery yourself in Bookings → Laundry.</Notice>
          <PayForMeCard
            what="laundry order"
            disabled={loading || busy || !count}
            buildRequest={() => {
              setTried(true);
              if (hasErrors(errors)) return null;
              return { serviceType: "laundry", payload: orderPayload() };
            }}
            onPaid={() => {
              reset();
              Alert.alert("Order placed", "Your laundry is paid. Follow it in Bookings → Laundry.");
              router.replace("/(tabs)/(bookings)?tab=laundry");
            }}
          />
        </ScrollView>
        <PriceBar
          amount={money(total)}
          caption={`${count} item${count === 1 ? "" : "s"}`}
          action={<Button title="Pay now" loading={loading || busy} disabled={loading || busy || !count} onPress={pay} />}
        />
      </KeyboardView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceSunken },
  scroll: { padding: space.md, gap: space.md, paddingBottom: space.xl },
});
