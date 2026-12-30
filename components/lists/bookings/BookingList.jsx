import React from "react";
import { FlatList, StyleSheet } from "react-native";
import Text from "../../ui/typography/BaseText";
import BookingCard from "../../cards/bookings/BookingCard";
import StorageBookingCard from "../../cards/bookings/StorageBookingCard";
import TransportBookingCard from "../../cards/bookings/TransportBookingCard";
import { useNavigation, useRouter } from "expo-router";
import { colors } from "../../../constants/theme";

const BookingList = ({ userBookings, navigation, onChanged }) => {
  const router = useRouter();
  // expo-router screens don't get a `navigation` prop automatically the way
  // React Navigation stack screens do — fall back to the hook if the caller
  // didn't (or couldn't) pass one down.
  const navHook = useNavigation();
  const nav = navigation || navHook;

  const renderBookingItem = ({ item }) => {
    // BookingCard already reads both booking.accommodation and
    // booking.hubclip (whichever is populated) — it was only ever the
    // routing here that never grew a "hubclip" case, so hubclip bookings
    // silently fell through to `return null` below.
    if (item.type === "accommodation" || item.type === "hubclip") {
      return (
        <BookingCard
          booking={item}
          onPress={() =>
            nav.navigate("BookingDetails", { bookingId: item.id })
          }
        />
      );
    }

    if (item.type === "storage") {
      return (
        <StorageBookingCard
          booking={item}
          onPress={() =>
            nav.navigate("StorageBookingDetails", {
              booking: JSON.stringify(item),
            })
          }
        />
      );
    }

    // An unpaid bus trip shows here too — its seat hold is still running, and
    // the card is the only place the user can resume that payment.
    if (item.type === "transport") {
      return (
        <TransportBookingCard
          booking={item}
          onChanged={onChanged}
          onPress={() =>
            router.push({
              pathname: "/(categories)/(transport)/unigo/Ticket",
              params: { groupRef: item.groupRef },
            })
          }
        />
      );
    }

    return null;
  };

  return (
    <FlatList
      data={userBookings}
      renderItem={renderBookingItem}
      keyExtractor={(item, index) => {
        // Prefixed by type so keys can never collide across the three
        // merged lists (accommodation/hubclip, storage, transport) even if
        // an underlying id/reference ever happened to coincide.
        if (item.type === "storage") return `storage-${item.bookingReference || item.id || index}`;
        if (item.type === "transport") return `transport-${item.groupRef || index}`;
        return `booking-${item.id || index}`;
      }}
      contentContainerStyle={styles.listContainer}
      ListEmptyComponent={
        <Text style={styles.emptyText}>No bookings available.</Text>
      }
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 10,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    color: colors.textMuted,
  },
});

export default BookingList;