import { useContext, useEffect } from "react";
import { View } from "react-native";
import { useNavigation, useRouter } from "expo-router";
import { UserContext } from "../../context/UserContext";
import { palette } from "../../constants/theme";

// First route. The launch animation (components/layout/LaunchOverlay) covers
// it; this only decides where to go once the signed-in user is known.
const Index = () => {
  const { user, isLoading } = useContext(UserContext);
  const router = useRouter();
  const navigation = useNavigation();

  useEffect(() => {
    // When the app is opened from a link, the linked screen sits above this
    // one; don't replace it.
    if (!navigation.isFocused()) return;
    if (isLoading) return;
    if (!user) router.replace("/FirstWelcomeScreen");
    else if (user.emailVerified) router.replace("/(tabs)/(index)");
    else router.replace("/EmailVerificationScreen");
  }, [isLoading, user, navigation]);

  return <View style={{ flex: 1, backgroundColor: palette.logoRed }} />;
};

export default Index;
