import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import PickupTimePicker from "../../components/sections/laundry/PickupTimePicker";
import { Button, Card, KeyboardView, PriceBar, StepHeader, Text, TextField, ToggleRow } from "../../components/ui";
import { useLaundryOrder } from "../../context/LaundryOrderContext";
import { hasErrors, pickupErrors } from "../../constants/laundryValidation";
import { money } from "../../utils/formatMoney";
import { colors, space } from "../../constants/theme";

const EDGES = ["top", "left", "right"];

/** Step 2: where to pick up and deliver, and when. */
export default function LaundryPickup() {
  const router = useRouter();
  const { details, setDetails, count, total } = useLaundryOrder();
  const [tried, setTried] = useState(false);
  const errors = pickupErrors(details);

  const next = () => {
    setTried(true);
    if (!hasErrors(errors)) router.push("/laundry/review");
  };

  return (
    <SafeAreaView style={styles.screen} edges={EDGES}>
      <StepHeader step={2} total={3} />
      <KeyboardView>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View>
            <Text variant="display" accessibilityRole="header">Pickup and delivery</Text>
            <Text tone="secondary" style={{ marginTop: 4 }}>Tell us where to collect your clothes and when you&apos;ll be around.</Text>
          </View>

          <Card>
            <View style={{ gap: space.md }}>
              <TextField
                label="Pick up from"
                placeholder="Hall or hostel, room number, landmark"
                value={details.pickup}
                onChangeText={(pickup) => setDetails({ pickup })}
                error={tried && errors.pickup}
                left={<TextField.Icon icon="map-marker-outline" />}
              />
              <ToggleRow label="Deliver to the same place" description="We bring your clean clothes back here" value={details.sameDelivery} onValueChange={(sameDelivery) => setDetails({ sameDelivery })} />
              {!details.sameDelivery && (
                <TextField
                  label="Deliver to"
                  placeholder="Where should we bring your clean clothes?"
                  value={details.delivery}
                  onChangeText={(delivery) => setDetails({ delivery })}
                  error={tried && errors.delivery}
                  left={<TextField.Icon icon="home-outline" />}
                />
              )}
            </View>
          </Card>

          <Card>
            <PickupTimePicker date={details.date} window={details.window} onDate={(date) => setDetails({ date })} onWindow={(window) => setDetails({ window })} />
            {tried && errors.when ? <Text variant="caption" tone="danger" style={{ marginTop: space.xs }}>{errors.when}</Text> : null}
          </Card>
        </ScrollView>
        <PriceBar amount={money(total)} caption={`${count} item${count === 1 ? "" : "s"}`} action={<Button title="Continue" onPress={next} />} />
      </KeyboardView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceSunken },
  scroll: { padding: space.md, gap: space.md, paddingBottom: space.xl },
});
