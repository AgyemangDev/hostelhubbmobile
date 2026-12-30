import { View, Image, StyleSheet, Dimensions, Platform } from "react-native";
import Text from "../../ui/typography/BaseText";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Button, PressableScale } from "../../ui";
import { colors } from "../../../constants/theme";

const { width } = Dimensions.get("window");

const ACTIONS = {
  laundry: { text: "Start Laundry", route: "/laundry" },
  storage: { text: "Store Now", route: "(StorageForm)" },
  transport: { text: "Travel Now", route: "/(categories)/(transport)" },
  shop: { text: "Shop Now", route: "(shop)" },
  accommodation: { text: "Reserve Now", route: "(hostels)" },
};

/**
 * One slide in the home carousel. The photo stays sharp; a dark gradient
 * rises from the bottom so the white text on top is easy to read.
 */
const StorageBanner = ({ facility }) => {
  const router = useRouter();
  const { text: buttonText, route } = ACTIONS[facility.type] || ACTIONS.storage;
  const go = () => router.push({ pathname: route });

  return (
    <PressableScale style={styles.container} onPress={go} accessibilityRole="button" accessibilityLabel={`${facility.name}. ${buttonText}`}>
      <Image source={facility.image || { uri: facility.imageUrl }} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={["rgba(4,48,43,0)", "rgba(4,48,43,0.55)", "rgba(4,32,29,0.92)"]}
        locations={[0, 0.45, 1]}
        style={styles.scrim}
        pointerEvents="none"
      />
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{facility.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{facility.description}</Text>
        <View style={styles.footer}>
          <View style={styles.location}>
            <Feather name="map-pin" size={13} color={colors.textInverse} />
            <Text style={styles.locationText} numberOfLines={1}>{facility.location}</Text>
          </View>
          <Button title={buttonText} icon="arrow-forward" iconPosition="right" size="sm" compact onPress={go} />
        </View>
      </View>
    </PressableScale>
  );
};

export default StorageBanner;

const shadow = { textShadowColor: "rgba(0,0,0,0.45)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 };

const styles = StyleSheet.create({
  container: {
    width: width - 32,
    height: 200,
    marginVertical: 10,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors.fill,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 6 },
      android: { elevation: 4 },
    }),
  },
  image: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  scrim: { position: "absolute", left: 0, right: 0, bottom: 0, height: "80%" },
  content: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingBottom: 14, gap: 4 },
  name: { fontSize: 17, fontWeight: "800", color: colors.textInverse, ...shadow },
  description: { fontSize: 13, lineHeight: 18, color: "rgba(255,255,255,0.92)", ...shadow },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 6 },
  location: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  locationText: { fontSize: 12, fontWeight: "600", color: colors.textInverse, ...shadow },
});
