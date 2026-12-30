import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Button, EmptyState, ScreenHeader, Skeleton, Text } from "../../../components/ui";
import PosterProfileHeader from "../../../components/headers/hubclipps/PosterProfileHeader";
import SavedClipCard from "../../../components/cards/hubclipps/SavedClipCard";
import market from "../../../services/hubclipsMarket";
import { colors, space } from "../../../constants/theme";

/** Public profile of whoever posted a clip, with their track record and live rooms. */
export default function PosterProfile() {
  const { id } = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    market.profile(String(id)).then(setProfile).catch((e) => setError(e.message));
  };
  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScreenHeader title="Profile" onBack={() => router.back()} />
      {error ? (
        <EmptyState illustration="error" title="Couldn't load this profile" body={error} action={<Button title="Try again" onPress={load} />} />
      ) : !profile ? (
        <View style={styles.list}>{[0, 1, 2].map((i) => <Skeleton key={i} height={i ? 120 : 160} radius={16} />)}</View>
      ) : (
        <FlatList
          data={profile.clips}
          keyExtractor={(c) => String(c.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: space.sm }}
          renderItem={({ item }) => (
            <View style={{ flex: 1 }}>
              <SavedClipCard item={item} onPress={() => router.push({ pathname: "/(tabs)/(Hubclipps)", params: { clip: item.id } })} />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: space.sm }} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={{ gap: space.lg, marginBottom: space.sm }}>
              <PosterProfileHeader profile={profile} />
              <Text variant="heading">Rooms posted</Text>
            </View>
          }
          ListEmptyComponent={<EmptyState variant="compact" icon="videocam-outline" title="No live rooms right now" />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: space.md, gap: space.sm, paddingBottom: space.xxl },
});
