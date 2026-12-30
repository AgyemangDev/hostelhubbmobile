import React, { useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import Text from "../../../components/ui/typography/BaseText";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AddHubclippsContext } from "../../../context/AddHubclippsContext";
import { ValidateHubclippsInfo } from "../../../utils/ValidationUtils/hubbclipsValidation";
import { institutions, roomTypes, amenitiesOptions, buildingTypes } from "../../../assets/data/data";
import { Button, Chip, PriceBar, SelectField, StepHeader, TextField, KeyboardView } from "../../../components/ui";
import ClipPriceCard from "../../../components/cards/hubclipps/ClipPriceCard";
import SavedPlaceList from "../../../components/lists/hubclipps/SavedPlaceList";
import market from "../../../services/hubclipsMarket";
import { minAgentProfit } from "../../../constants/hubclipPricing";
import { money } from "../../../utils/formatMoney";
import { colors, space, type } from "../../../constants/theme";

// Hostels this person saved before, kept on the phone so they show instantly.
const MY_PLACES_KEY = "hubclips.myPlaces";
const AMENITIES_SHOWN = 8;

// PriceBar pads the bottom inset itself; padding it here too doubled the gap on iOS.
const SCREEN_EDGES = ["top", "left", "right"];

export default function AccommodationInfoScreen() {
  const router = useRouter();
  const { draft, setDraft } = useContext(AddHubclippsContext);
  const [showAllAmenities, setShowAllAmenities] = useState(false);

  const isAgent = draft.poster_kind === "agent";
  const [myPlaces, setMyPlaces] = useState([]);
  const [matches, setMatches] = useState([]);
  const searchSeq = useRef(0);

  // Saved hostels: cached copy first, then a fresh one.
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(MY_PLACES_KEY)
      .then((raw) => raw && live && setMyPlaces(JSON.parse(raw)))
      .catch(() => {});
    market
      .myPlaces()
      .then((rows) => {
        if (!live) return;
        setMyPlaces(rows || []);
        AsyncStorage.setItem(MY_PLACES_KEY, JSON.stringify(rows || [])).catch(() => {});
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // As they type the name, look for the same hostel already on HostelHubb.
  useEffect(() => {
    const name = String(draft.hostel_name || "").trim();
    if (draft.place_id || name.length < 3) {
      setMatches([]);
      return;
    }
    const seq = ++searchSeq.current;
    const t = setTimeout(() => {
      market
        .searchPlaces({ q: name, institution: draft.institution })
        .then((rows) => seq === searchSeq.current && setMatches(rows || []))
        .catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, [draft.hostel_name, draft.institution, draft.place_id]);

  const set = (key, value) => setDraft({ ...draft, [key]: value });
  // Typing a different name unlinks the saved hostel.
  const setName = (v) => setDraft({ ...draft, hostel_name: v, ...(draft.place_id ? { place_id: null, place: null } : null) });
  const pickPlace = (p) => {
    setMatches([]);
    setDraft({
      ...draft,
      place_id: p.id,
      place: {
        name: p.name,
        has_contact: p.has_contact,
        contact_name: p.contact_name,
        payout_on_file: p.payout_on_file,
        payout_hint: p.payout_hint,
        is_hostelhubb_partner: p.is_hostelhubb_partner,
        mine: p.mine,
      },
      hostel_name: p.name,
      category: p.category || draft.category,
      institution: p.institution || draft.institution,
      location: p.location || draft.location,
      latitude: Number.isFinite(p.latitude) ? String(p.latitude) : draft.latitude,
      longitude: Number.isFinite(p.longitude) ? String(p.longitude) : draft.longitude,
      manager_or_porter_name: p.contact_name || draft.manager_or_porter_name,
      manager_or_porter_contact: p.mine && p.contact_phone ? p.contact_phone : draft.manager_or_porter_contact,
      contact_role: p.contact_role || draft.contact_role,
      payout: p.mine && p.payout ? { ...draft.payout, ...p.payout } : draft.payout,
    });
  };
  const toggleAmenity = (value) => {
    const current = draft.amenities || [];
    set("amenities", current.includes(value) ? current.filter((a) => a !== value) : [...current, value]);
  };

  const price = Number(String(draft.price || "").replace(/[^0-9.]/g, "")) || 0;
  const profit = Number(draft.agent_profit) || 0;
  const minProfit = minAgentProfit(price);
  const amenities = showAllAmenities ? amenitiesOptions : amenitiesOptions.slice(0, AMENITIES_SHOWN);

  const handleContinue = () => {
    const errors = ValidateHubclippsInfo(draft);
    if (errors.length > 0) {
      Alert.alert("A few details missing", errors[0]);
      return;
    }
    router.push("/ManagerInfoScreen");
  };

  return (
    <SafeAreaView style={styles.screen} edges={SCREEN_EDGES}>
      <StepHeader step={1} total={4} />
      <KeyboardView>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={type.display} accessibilityRole="header">Tell us about the room</Text>

        <TextField
          label="Hostel or house name"
          value={draft.hostel_name}
          onChangeText={setName}
          placeholder="e.g. Nana Ama Hostel"
          autoCapitalize="words"
        />
        {draft.place_id ? (
          <Text style={[type.caption, { color: colors.success, fontWeight: "700", marginTop: -space.sm }]}>
            Saved hostel linked. Its contact{isAgent ? " and payment" : ""} details carry over.
          </Text>
        ) : null}
        <SavedPlaceList title="Already on HostelHubb. Is it one of these?" places={matches} onPick={pickPlace} />
        {!draft.place_id && !draft.hostel_name && myPlaces.length ? (
          <SavedPlaceList title="Your saved hostels" places={myPlaces.slice(0, 5)} onPick={pickPlace} />
        ) : null}

        <View style={styles.group}>
          <Text style={styles.label}>Type of place</Text>
          <View style={styles.chips}>
            {buildingTypes.map((b) => (
              <Chip key={b.value} label={b.label} selected={draft.category === b.value} onPress={() => set("category", b.value)} />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>Room</Text>
          <View style={styles.chips}>
            {roomTypes.map((r) => (
              <Chip key={r.label} label={r.label} selected={draft.room_type === r.label} onPress={() => set("room_type", r.label)} />
            ))}
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: space.sm }}>
          <View style={{ flex: 1 }}>
            <TextField
              label={isAgent ? "Hostel's price per year (GH₵)" : "Price per year (GH₵)"}
              value={String(draft.price ?? "")}
              onChangeText={(v) => set("price", v.replace(/[^0-9]/g, ""))}
              keyboardType="number-pad"
              placeholder="0"
            />
          </View>
          <View style={{ flex: 1 }}>
            <SelectField
              label="School"
              sheetTitle="Which school is it near?"
              value={draft.institution}
              options={institutions.map((i) => i.label)}
              onChange={(v) => set("institution", v)}
            />
          </View>
        </View>
        {isAgent ? (
          <TextField
            label="Your profit (GH₵)"
            value={String(draft.agent_profit ?? "")}
            onChangeText={(v) => set("agent_profit", v.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            placeholder={price ? `At least ${minProfit}` : "0"}
            hint={price && profit < minProfit ? `At least ${money(minProfit, { decimals: 0 })} so it covers HostelHubb's 2.5% share.` : undefined}
          />
        ) : null}
        {price ? <ClipPriceCard kind={isAgent ? "agent" : "student"} hostelPrice={price} agentProfit={profit} /> : null}

        <TextField
          label="Area"
          value={draft.location}
          onChangeText={(v) => set("location", v)}
          placeholder="e.g. Ayeduase"
          autoCapitalize="words"
        />

        <View style={styles.group}>
          <Text style={styles.label}>What's included</Text>
          <View style={styles.chips}>
            {amenities.map((a) => (
              <Chip
                key={a.label}
                label={a.label}
                selected={(draft.amenities || []).includes(a.label)}
                onPress={() => toggleAmenity(a.label)}
              />
            ))}
            {amenitiesOptions.length > AMENITIES_SHOWN ? (
              <Chip
                label={showAllAmenities ? "Show fewer" : `+ ${amenitiesOptions.length - AMENITIES_SHOWN} more`}
                onPress={() => setShowAllAmenities((v) => !v)}
              />
            ) : null}
          </View>
        </View>
      </ScrollView>
      <PriceBar action={<Button title="Continue" onPress={handleContinue} />} />
      </KeyboardView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  group: { gap: space.xs },
  label: { ...type.caption, fontWeight: "700", color: colors.text },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
});
