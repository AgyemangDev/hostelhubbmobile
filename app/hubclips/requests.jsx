import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Button, EmptyState, Notice, ScreenHeader, Skeleton, Tabs } from "../../components/ui";
import PosterRequestCard from "../../components/cards/hubclipps/PosterRequestCard";
import MyClipCard from "../../components/cards/hubclipps/MyClipCard";
import market from "../../services/hubclipsMarket";
import { colors, space } from "../../constants/theme";

/**
 * For whoever posts clips: booking requests to answer within 48 hours, and
 * their clips with a switch to mark a room taken.
 */
export default function HubclipRequests() {
  const [tab, setTab] = useState("requests");
  const [requests, setRequests] = useState(null);
  const [clips, setClips] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [r, c] = await Promise.all([market.requests(), market.myClips()]);
      setRequests(r || []);
      setClips(c || []);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const answer = (request, accept) => {
    const go = async () => {
      setBusyId(request.id);
      try {
        await (accept ? market.accept(request.id) : market.decline(request.id));
        await load();
      } catch (e) {
        Alert.alert("Couldn't update the request", e.message);
      } finally {
        setBusyId(null);
      }
    };
    if (accept) return go();
    Alert.alert("Decline this request?", "The student is told the room isn't available.", [
      { text: "Keep it", style: "cancel" },
      { text: "Decline", style: "destructive", onPress: go },
    ]);
  };

  const toggle = async (clip, available) => {
    setBusyId(clip.id);
    setClips((list) => list.map((c) => (c.id === clip.id ? { ...c, accommodation_availability: available } : c)));
    try {
      await market.setAvailability(clip.id, available);
    } catch (e) {
      setClips((list) => list.map((c) => (c.id === clip.id ? { ...c, accommodation_availability: !available } : c)));
      Alert.alert("Couldn't update the clip", e.message);
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = (requests || []).filter((r) => r.lifecycle_status === "pending").length;
  const loading = (requests === null || clips === null) && !error;
  const data = tab === "requests" ? requests || [] : clips || [];

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader
        title="My Hubclips"
        onBack={() => router.back()}
        right={<Button title="Messages" variant="ghost" size="sm" onPress={() => router.push("/messages")} />}
      />
      <View style={styles.tabs}>
        <Tabs
          variant="segmented"
          value={tab}
          onChange={setTab}
          options={[
            { value: "requests", label: pendingCount ? `Requests · ${pendingCount}` : "Requests" },
            { value: "clips", label: "My clips" },
          ]}
        />
      </View>
      {loading ? (
        <View style={styles.list}>{[0, 1, 2].map((i) => <Skeleton key={i} height={120} radius={16} />)}</View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) =>
            tab === "requests" ? (
              <PosterRequestCard
                request={item}
                busy={busyId === item.id}
                onAccept={() => answer(item, true)}
                onDecline={() => answer(item, false)}
                onChat={() => router.push(`/messages/${item.conversation_id}`)}
              />
            ) : (
              <MyClipCard clip={item} busy={busyId === item.id} onToggle={(v) => toggle(item, v)} />
            )
          }
          ItemSeparatorComponent={() => <View style={{ height: space.sm }} />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.brand} />}
          ListHeaderComponent={
            tab === "requests" && data.length ? (
              <Notice tone="info">Answer each request within 48 hours or it expires. Once paid, HostelHubb holds the money until the student moves in.</Notice>
            ) : null
          }
          ListEmptyComponent={
            error ? (
              <EmptyState illustration="error" title="Couldn't load your Hubclips" body={error} action={<Button title="Try again" onPress={load} />} />
            ) : tab === "requests" ? (
              <EmptyState icon="mail-unread-outline" title="No requests yet" body="When a student wants one of your rooms, the request shows up here and we notify you." />
            ) : (
              <EmptyState icon="videocam-outline" title="No clips yet" body="Post a short video of a room and students near campus can book it." action={<Button title="Post a room" onPress={() => router.push("/IntroductionScreen")} />} />
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceSunken },
  tabs: { paddingHorizontal: space.md, paddingBottom: space.xs },
  list: { padding: space.md, gap: space.sm, paddingBottom: space.xxl },
});
