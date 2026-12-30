// app/SearchScreen.jsx — search hostels by name, area or school, with filters.
import React, { useContext, useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { AccommodationContext } from "../context/AccommodationContext";
import CardListScreen from "../components/lists/accommodation/CardListScreen";
import SkeletonCards from "../components/skeletons/accommodation/SkeletonCard";
import FilterSheet from "../components/sheets/accommodation/FilterSheet";
import FilterButton from "../components/buttons/accommodation/FilterButton";
import { Button, EmptyState, KeyboardView, SearchField, Text } from "../components/ui";
import { colors, space } from "../constants/theme";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const {
    accommodations,
    loading,
    loadMore,
    hasMore,
    searchAccommodations,
    searchLoading,
    searchQuery,
    setSearchQuery,
    filters,
    clearFilters,
  } = useContext(AccommodationContext);

  // Home's filter button opens this screen with ?filters=1 to go straight to the sheet.
  const { filters: openFilters } = useLocalSearchParams();
  const [filterOpen, setFilterOpen] = useState(openFilters === "1");
  // The search box autofocuses, so drop the keyboard before the filter sheet
  // slides up or it would cover the sheet's options and buttons.
  const openFilterSheet = () => {
    Keyboard.dismiss();
    setFilterOpen(true);
  };

  const results = searchQuery ? searchAccommodations : accommodations;
  const isLoading = searchQuery ? searchLoading : loading;
  const activeFilterCount =
    filters.roomTypes.length +
    filters.buildingTypes.length +
    filters.amenities.length +
    filters.locations.length +
    filters.rules.length +
    (filters.institution ? 1 : 0) +
    (filters.availableOnly ? 1 : 0) +
    (filters.priceRange[0] > 2000 || filters.priceRange[1] < 30000 ? 1 : 0);

  const summary = isLoading && !results.length
    ? "Finding places…"
    : `${results.length} ${results.length === 1 ? "place" : "places"} to stay${searchQuery ? ` for “${searchQuery.trim()}”` : ""}`;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardView>
        <View style={styles.searchRow}>
          <View style={styles.searchFlex}>
            <SearchField
              autoFocus={openFilters !== "1"}
              placeholder="Hostel, area or school"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <FilterButton onPress={openFilterSheet} activeCount={activeFilterCount} />
        </View>

        <View style={styles.summary}>
          <Text variant="bodyStrong" numberOfLines={1} style={styles.summaryText}>{summary}</Text>
          {activeFilterCount > 0 ? (
            <Button title="Clear filters" variant="ghost" size="sm" onPress={clearFilters} />
          ) : null}
        </View>

        {isLoading && !results.length ? (
          <View style={styles.pad}><SkeletonCards /></View>
        ) : !results.length ? (
          <EmptyState
            variant="fill"
            icon="search-outline"
            title="No places match"
            body={activeFilterCount ? "Try fewer filters, or search another area or school." : "Try another hostel name, area or school."}
            action={activeFilterCount ? <Button title="Clear filters" variant="secondary" onPress={clearFilters} /> : null}
          />
        ) : (
          <CardListScreen
            hostels={results}
            loading={isLoading}
            onEndReached={!searchQuery && hasMore ? loadMore : null}
          />
        )}
      </KeyboardView>

      <FilterSheet visible={filterOpen} onClose={() => setFilterOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  searchRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.xs },
  searchFlex: { flex: 1 },
  summary: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.sm, minHeight: 40, paddingHorizontal: space.lg, paddingVertical: space.xs },
  summaryText: { flex: 1 },
  pad: { paddingHorizontal: space.lg },
});
