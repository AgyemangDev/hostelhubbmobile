import React, { useRef, useEffect, useContext, useCallback } from "react";
import { View, StyleSheet, Platform } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { AddHubclippsContext } from "../../../context/AddHubclippsContext";
import { handleBookingProcess } from "../../../services/bookingServices";
import { UserContext } from "../../../context/UserContext";
import { useRouter } from "expo-router";

import VideoPlayer from "./VideoPlayer";
import RightActions from "../../buttons/hubclipps/RightActions";
import LeftInfo from "./LeftInfo";
import ReservationButton from "../../buttons/hubclipps/ReservationButton";

export default function HubClip({ item, height, isActive }) {
  const router = useRouter();
  const playerRef = useRef(null);
  const isFocused = useIsFocused();
  const { incrementView } = useContext(AddHubclippsContext);

  const { user, userInfo, patchUserData, refreshUserInfo, currentExpoToken } =
    useContext(UserContext);

  const viewTimerRef = useRef(null);
  const hasCountedViewRef = useRef(false);

  useEffect(() => {
    if (!playerRef.current) return;

    if (isActive && isFocused) {
      playerRef.current.play();

      if (!hasCountedViewRef.current) {
        viewTimerRef.current = setTimeout(() => {
          incrementView(item.id);
          hasCountedViewRef.current = true;
        }, 5000);
      }
    } else {
      playerRef.current.pause();
      playerRef.current.currentTime = 0;

      if (viewTimerRef.current) {
        clearTimeout(viewTimerRef.current);
        viewTimerRef.current = null;
      }
    }

    return () => {
      if (viewTimerRef.current) {
        clearTimeout(viewTimerRef.current);
        viewTimerRef.current = null;
      }
    };
  }, [isActive, isFocused, item.id, incrementView]);

  const TAB_BAR_HEIGHT = Platform.OS === "ios" ? 83 : 60;

  const handleReserve = async () => {
    try {
      const firebaseToken = await user.getIdToken(true);

      await handleBookingProcess({
        user,
        userInfo,
        formData: {
          selectedRoomType: item.room_type,
          selectedPayment: item.price,
        },
        hostelId: item.id,
        bookingSource: "hubclip",
        router,
        patchUserData,
        currentExpoToken,
        firebaseToken,
        onSuccess: () => router.push("/(tabs)/(bookings)"),
        onError: () => {},
      });
    } catch (err) {
      console.error("Booking failed:", err);
    }
  };

  // Called by ReservationButton after onPress resolves
  // Forces a fresh /me fetch so the profile is current after booking
  const handleBookingComplete = useCallback(async () => {
    await refreshUserInfo(true);
  }, [refreshUserInfo]);

  return (
    <View style={[styles.container, { height }]}>
      <VideoPlayer
        uri={item.video_url}
        onPlayerReady={(player) => {
          playerRef.current = player;
        }}
      />

      <View style={[styles.overlay, { bottom: TAB_BAR_HEIGHT + 92 }]}>
        <LeftInfo item={item} />
        <RightActions
          frontImage={item.front_image_url}
          views={item.views}
          clipId={item.id}
          clip={item}
        />
      </View>

      <View style={[styles.bottom, { bottom: TAB_BAR_HEIGHT + 18 }]}>
        <ReservationButton
          onPress={handleReserve}
          price={item.price}
          feeRate={item.student_fee_rate}
          title={item.hostel_name}
          onBookingComplete={handleBookingComplete}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#000",
  },
  overlay: {
    position: "absolute",
    left: 16,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  bottom: {
    position: "absolute",
    left: 16,
    right: 16,
  },
});