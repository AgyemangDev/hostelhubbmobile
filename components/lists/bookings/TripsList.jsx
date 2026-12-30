import React, { useMemo } from "react";
import { RefreshControl, SectionList, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Button, EmptyState, SectionHeader } from "../../ui";
import TripCard from "../../cards/bookings/TripCard";
import StorageBookingCard from "../../cards/bookings/StorageBookingCard";
import TransportBookingCard from "../../cards/bookings/TransportBookingCard";
import PastTripRow from "./PastTripRow";
import BookingsSkeleton from "../../skeletons/bookings/BookingsSkeleton";
import { useBookingsContext } from "../../../context/BookingsContext";
import { bookingTotal } from "../../../constants/bookingConstants";
import { isPastTrip, tripTime } from "../../../utils/bookingTrip";
import { colors, space } from "../../../constants/theme";

// Most urgent first: waiting on the student, then the hostel, then stays.
const ORDER = { awaiting_payment: 0, pending: 1, upcoming: 2, active: 3 };
const byOrder = (a, b) => (ORDER[a.lifecycle_status] ?? 9) - (ORDER[b.lifecycle_status] ?? 9) || tripTime(b) - tripTime(a);

/**
 * The student's Bookings tab: current hostel bookings as large photo cards,
 * storage orders and bus trips, then past bookings as a compact list.
 */
export default function TripsList({ refreshing, onRefresh }) {
  const router = useRouter();
  const { bookings, storageBookings, transportBookings, loading, error, refetchTransport } = useBookingsContext();

  const sections = useMemo(() => {
    const rooms = (bookings || []).map((b) => ({ ...b, payment_option: bookingTotal(b) }));
    const current = rooms.filter((b) => !isPastTrip(b)).sort(byOrder);
    const past = rooms.filter(isPastTrip).sort((a, b) => tripTime(b) - tripTime(a));
    const other = [
      ...(storageBookings || []),
      ...(transportBookings || []).map((t) => ({ ...t, bookingDate: t.createdAt ? new Date(t.createdAt).getTime() : 0 })),
    ].sort((a, b) => (b.bookingDate || 0) - (a.bookingDate || 0));
    return [
      { key: "current", title: "Your hostel", data: current },
      { key: "other", title: "Storage and bus trips", data: other },
      { key: "past", title: "Past bookings", data: past },
    ].filter((s) => s.data.length);
  }, [bookings, storageBookings, transportBookings]);

  if (loading && !refreshing) return <BookingsSkeleton count={3} />;

  const refresh = <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />;

  const renderItem = ({ item, section }) => {
    if (section.key === "current") return <TripCard booking={item} />;
    if (section.key === "past") return <PastTripRow booking={item} />;
    if (item.type === "storage") {
      return <StorageBookingCard booking={item} onPress={() => router.push({ pathname: "/StorageBookingDetails", params: { id: item.id } })} />;
    }
    if (item.type === "transport") {
      return (
        <TransportBookingCard
          booking={item}
          onChanged={refetchTransport}
          onPress={() => router.push({ pathname: "/(categories)/(transport)/unigo/Ticket", params: { groupRef: item.groupRef } })}
        />
      );
    }
    return null;
  };

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item, index) => `${item.type || "room"}-${item.id || item.bookingReference || item.groupRef || index}`}
      renderItem={renderItem}
      renderSectionHeader={({ section }) => <SectionHeader title={section.title} style={styles.header} />}
      stickySectionHeadersEnabled={false}
      refreshControl={refresh}
      contentContainerStyle={[styles.list, !sections.length && styles.fill]}
      style={styles.screen}
      ListEmptyComponent={error ? (
        <EmptyState illustration="error" title="Couldn't load your bookings" body="Pull down to try again. If it keeps happening, contact customer care." />
      ) : (
        <EmptyState
          illustration="empty"
          title="No bookings yet"
          body="When you book a hostel, storage or a bus seat, it shows up here."
          action={<Button title="Find a hostel" onPress={() => router.push("/(tabs)/(index)")} />}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: space.lg, paddingBottom: space.xxxl, gap: space.md },
  fill: { flexGrow: 1, justifyContent: "center" },
  header: { paddingTop: space.md, backgroundColor: colors.background },
});
