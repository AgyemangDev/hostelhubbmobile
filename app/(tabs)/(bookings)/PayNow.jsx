import React, { useContext, useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { UserContext } from "../../../context/UserContext";
import { useBookingsContext } from "../../../context/BookingsContext";
import { initiatePayment } from "../../../services/paymentService";
import { usePaymentConfirmation } from "../../../hooks/usePaymentConfirmation";
import { SafeAreaView } from "react-native-safe-area-context";
import API_BASE_URL from "../../../utils/api/api";
import { bookingFeeRate, bookingTotal } from "../../../constants/bookingConstants";
import {
  clearPendingReferral,
  getPendingReferral,
} from "../../../utils/referralStorage";

import PropertyCard from "../../../components/cards/bookings/PropertyCard";
import BookingDetails from "../../../components/sections/bookings/BookingDetails";
import AmountSection from "../../../components/sections/bookings/AmountSection";
import ReferralCodeField from "../../../components/forms/referral/ReferralCodeField";
import { money } from "../../../utils/formatMoney";
import { Button, Card, KeyboardView, Notice, PriceBar, ScreenHeader } from "../../../components/ui";
import PayForMeCard from "../../../components/cards/payments/PayForMeCard";
import TenancyAgreementCard from "../../../components/sections/bookings/TenancyAgreementCard";
import DeadlineTimer from "../../../components/feedback/bookings/DeadlineTimer";
import { colors, space } from "../../../constants/theme";
import { DEMO } from "../../../constants/demo";

/* ─── Main screen ─────────────────────────────────────────────────────────── */
const PayNow = () => {
  const router = useRouter();
  const { user, userInfo } = useContext(UserContext);
  const { confirm, busy } = usePaymentConfirmation();
  const { refetch: refetchBookings } = useBookingsContext();

  // Fetched by id rather than passed as a JSON-stringified route param —
  // that param round-trip was corrupting the accommodation image's Firebase
  // Storage URL (never an issue for hubclip's shorter/simpler URLs), which
  // is exactly why the image only failed to load for accommodation
  // bookings on this screen.
  const { bookingId: routeBookingId } = useLocalSearchParams();
  // Room bookings need the tenancy agreement accepted before paying.
  const [agreementOk, setAgreementOk] = useState(true);
  const [bookingData, setBookingData] = useState(null);
  const [fetchError, setFetchError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!routeBookingId || !user) return;

    let cancelled = false;

    (async () => {
      try {
        if (__DEV__ && DEMO) {
          const { demoBookings } = require("../../../services/demoData");
          const demo = await demoBookings.room(String(routeBookingId));
          if (!cancelled) setBookingData(demo);
          return;
        }
        const token = await user.getIdToken(false);
        const res = await fetch(`${API_BASE_URL}/bookings/accommodation/fetch/${routeBookingId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Could not load booking");
        if (!cancelled) setBookingData(data.booking);
      } catch (err) {
        console.error("[PayNow] Failed to fetch booking:", err);
        if (!cancelled) setFetchError(err.message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [routeBookingId, user]);

  // Referral code, optional — same "buyer picks a referrer at payment time"
  // model already used for storage (app/(StorageForm)/ReferralStep.jsx),
  // now offered here too since accommodation/hubclip bookings never had a
  // chance to capture one.
  const [referralCode, setReferralCode] = useState("");
  const [referralChecking, setReferralChecking] = useState(false);
  const [referralMatch, setReferralMatch] = useState(null); // { id, firstname, surname }
  const [referralError, setReferralError] = useState(null);
  const [pendingReferralLoaded, setPendingReferralLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getPendingReferral()
      .then((pending) => {
        if (active && pending?.code) setReferralCode(pending.code);
      })
      .finally(() => {
        if (active) setPendingReferralLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pendingReferralLoaded || !referralCode || referralMatch || referralChecking || !user) {
      return;
    }
    checkReferralCode();
  }, [pendingReferralLoaded]);

  if (fetchError) {
    return (
      <SafeAreaView style={s.root} edges={SCREEN_EDGES}>
        <ScreenHeader title="Complete payment" />
        <View style={s.centered}>
          <Notice tone="danger" title="Couldn't load this booking">{fetchError}</Notice>
          <Button title="Back to bookings" variant="secondary" onPress={() => router.replace("/(tabs)/(bookings)")} style={{ marginTop: space.md }} />
        </View>
      </SafeAreaView>
    );
  }

  if (!bookingData || !userInfo) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  const checkReferralCode = async () => {
    const trimmed = referralCode.trim();
    if (!trimmed || referralChecking) return;

    setReferralChecking(true);
    setReferralError(null);
    setReferralMatch(null);

    try {
      const token = await user.getIdToken(false);
      const res = await fetch(
        `${API_BASE_URL}/api/referral/validate?code=${encodeURIComponent(trimmed)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Couldn't check that code");
      if (!data.valid) {
        setReferralError(data.error || "No student found with that referral code.");
        return;
      }

      setReferralMatch(data.student);
    } catch (err) {
      setReferralError(err.message);
    } finally {
      setReferralChecking(false);
    }
  };

  const clearReferral = () => {
    setReferralCode("");
    setReferralMatch(null);
    setReferralError(null);
  };

  const accommodationInfo =
    bookingData.type === "hubclip"
      ? bookingData.hubclip
      : bookingData.accommodation;

  const {
    room_type,
    payment_option,
    status,
    booking_date,
    id: bookingId,
  } = bookingData;

  // payment_option on the booking record is the raw, owner-set price — the
  // same value the "All Bookings" card showed with the markup already
  // applied (AllBookings.jsx multiplies it before handing it to
  // BookingCard). This screen was showing the raw figure instead, so a
  // student would see one amount here and then get charged 5% more —
  // matching it to what's actually charged server-side.
  const amount = bookingTotal(bookingData);

  /* ── Handlers ── */
  // Amount is computed server-side from the booking record — never sent
  // from the client.
  //
  // Plain function, not useCallback: bookingData now only exists after an
  // async fetch resolves, so the component renders once with it still null
  // (returning the loading view above) and again once it arrives. A Hook
  // declared after those conditional returns — as this useCallback was —
  // gets skipped on the first render and called on the second, which React
  // treats as a change in hook order and crashes with "Rendered fewer hooks
  // than expected." doPayment isn't passed to anything that needs referential
  // stability across renders, so it doesn't need to be memoized at all.
  const doPayment = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Demo booking: no checkout and no money; the booking is marked paid.
      if (__DEV__ && DEMO) {
        const { demoBookings } = require("../../../services/demoData");
        await demoBookings.payRoom(bookingId);
        await refetchBookings().catch(() => {});
        router.replace("(bookings)/PaymentCompleted");
        return;
      }

      const { authorization_url, reference } = await initiatePayment({
        user,
        type: bookingData.type === "hubclip" ? "hubclip" : "accommodation",
        payload: {
          bookingId,
          accommodationId: bookingData.accommodation_id,
          accommodationOwnerId: bookingData.accommodation_owner_id,
          referrerId: referralMatch?.id || null,
        },
      });

      const result = await confirm({ authorization_url, reference });

      if (result === "success") {
        await clearPendingReferral();
        // The bookings list only refetches on pull-to-refresh now (no more
        // silent refetch-on-focus) — without this, coming back from a
        // completed payment showed the exact same stale, unpaid booking
        // with "Pay Now" still on it, since nothing ever told
        // BookingsContext the payment had gone through. This is the one
        // moment we actually know that happened, so it refetches right
        // here instead of waiting on a focus event that no longer fires.
        try {
          await refetchBookings();
        } catch (err) {
          console.error("[PayNow] Failed to refresh bookings after payment:", err);
        }

        router.replace(
          "(bookings)/PaymentCompleted"
        );
      }
    } catch (err) {
      console.error("Payment error:", err);
      Alert.alert("Payment couldn't start", err.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goToPaid = async () => {
    await clearPendingReferral();
    await refetchBookings().catch(() => {});
    router.replace("(bookings)/PaymentCompleted");
  };

  const isBusy = loading || busy;
  const price = Number(payment_option || 0);
  const isHubclip = bookingData.type === "hubclip";

  return (
    <SafeAreaView style={s.root} edges={SCREEN_EDGES}>
      <ScreenHeader
        title="Complete payment"
        subtitle={accommodationInfo?.accommodation_name || accommodationInfo?.hostel_name || undefined}
      />
      <KeyboardView>
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {!bookingData.payment_status && bookingData.payment_due_at ? (
            <DeadlineTimer dueAt={bookingData.payment_due_at} kind="payment" />
          ) : null}

          <PropertyCard accommodationInfo={accommodationInfo} room_type={room_type} />

          <AmountSection price={price} amount={amount} feeRate={bookingFeeRate(bookingData)} />

          <BookingDetails booking_date={booking_date} status={status} accommodationInfo={accommodationInfo} />

          {!isHubclip ? (
            <TenancyAgreementCard bookingId={bookingId} onChange={setAgreementOk} />
          ) : null}

          <Card>
            <ReferralCodeField
              label="Referral code (optional)"
              placeholder="Enter referral code"
              matchedBody="They'll earn a reward when you pay. It doesn't change your price."
              code={referralCode}
              onChangeCode={(text) => {
                setReferralCode(text);
                setReferralMatch(null);
                setReferralError(null);
              }}
              checking={referralChecking}
              match={referralMatch}
              error={referralError}
              onCheck={checkReferralCode}
              onClear={clearReferral}
            />
          </Card>

          <PayForMeCard
            what="room"
            disabled={!agreementOk || isBusy}
            buildRequest={() => ({
              serviceType: isHubclip ? "hubclip" : "accommodation",
              serviceRefId: bookingId,
              payload: { referrerId: referralMatch?.id || null },
            })}
            onPaid={goToPaid}
          />

          <Notice tone="success" icon="shield-checkmark-outline" title="Pay only through HostelHubb">
            Never send money to a manager's, agent's or student's personal number. Paying here gives you a receipt and HostelHubb's support if anything goes wrong.
          </Notice>
        </ScrollView>
      </KeyboardView>

      <PriceBar
        amount={money(amount)}
        caption={agreementOk ? "Mobile money or card" : "Sign the agreement first"}
        action={
          <Button
            title={busy ? "Confirming…" : "Pay now"}
            icon="lock-closed"
            loading={isBusy}
            disabled={!agreementOk || isBusy}
            onPress={doPayment}
          />
        }
      />
    </SafeAreaView>
  );
};

export default PayNow;

// PriceBar pads the bottom inset itself.
const SCREEN_EDGES = ["top", "left", "right"];

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.fill },
  centered: { flex: 1, justifyContent: "center", padding: space.xl },
  scroll: { flex: 1 },
  scrollContent: { padding: space.md, gap: space.md, paddingBottom: space.xl },
});
