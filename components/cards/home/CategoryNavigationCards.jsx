import React from "react";
import { View, StyleSheet, ImageBackground, Dimensions } from "react-native";
import Text from "../../ui/typography/BaseText";
import { useRouter } from "expo-router";
import { PressableScale } from "../../ui";
import { colors } from "../../../constants/theme";

const screenWidth = Dimensions.get("window").width;
const cardWidth = (screenWidth - 48) / 4;

// Fixed order: Laundry first. Hostels live in search and the home lists.
const categories = [
  { name: "Laundry", image: require("../../../assets/images/laundry.jpg"), route: "/laundry" },
  { name: "Storage", image: require("../../../assets/images/storagebox.png"), route: "/(StorageForm)" },
  { name: "Data Shop", image: require("../../../assets/images/data.png"), route: "/(categories)/(shop)" },
  { name: "Transport", image: require("../../../assets/images/transport.png"), route: "/(categories)/(transport)" },
];

const CategoryNavigationCards = () => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {categories.map((item) => (
        <PressableScale key={item.name} style={[styles.card, { width: cardWidth }]} onPress={() => router.push(item.route)} accessibilityRole="button" accessibilityLabel={item.name}>
          <ImageBackground
            source={item.image}
            style={styles.imageBackground}
            imageStyle={styles.imageStyle}
            resizeMode="cover"
          >
            {/* dark gradient overlay so text is always readable */}
            <View style={styles.overlay} />
            <Text style={styles.label}>{item.name}</Text>
          </ImageBackground>
        </PressableScale>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  card: {
    borderRadius: 14,
    overflow: "hidden",
    height: 90,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  imageBackground: {
    flex: 1,
    justifyContent: "flex-end",
  },
  imageStyle: {
    borderRadius: 14,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.38)",
    borderRadius: 14,
  },
  label: {
    color: colors.textInverse,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    paddingBottom: 8,
    paddingHorizontal: 4,
    letterSpacing: 0.2,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default CategoryNavigationCards;