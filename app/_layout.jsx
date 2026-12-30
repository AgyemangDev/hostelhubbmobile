import { useFonts } from "expo-font";
import { useEffect, useState, useRef } from "react";
import * as Linking from "expo-linking";
import Toast from "react-native-toast-message";
import { setupProviders } from "../utils/providers";
import { checkForAppUpdates } from "../utils/update";
import MainLayout from "../components/layout/MainLayout";
import ReviewPromptWrapper from "../components/layout/ReviewPromptWrapper";
import AppUpdateGate from "../components/layout/AppUpdateGate";
import LaunchOverlay from "../components/layout/LaunchOverlay";
import ProfilePromptsGate from "../components/layout/ProfilePromptsGate";
import notificationService from "../lib/firebase/notificationService";
import { AppState, View } from "react-native";
import { extractReferralCode, savePendingReferral } from "../utils/referralStorage";
import { fontFiles, setFontsReady } from "../constants/fonts";

// Built once. Calling setupProviders() inside render made a new component
// type on every render, which would remount the whole app.
const ProvidersWrapper = setupProviders();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  // If the font files fail to load, carry on in the system font rather than
  // leaving the app on a blank screen.
  const loaded = fontsLoaded || Boolean(fontError);
  setFontsReady(fontsLoaded);

  const [updateChecked, setUpdateChecked] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    if (!loaded) return;

    const initializeApp = async () => {
      await checkForAppUpdates();

      setUpdateChecked(true);

      const notificationCleanup =
        notificationService.listenToNotifications();

      notificationService.resetBadgeCount();

      const appStateSubscription = AppState.addEventListener(
        "change",
        async (nextAppState) => {
          if (
            appState.current.match(/inactive|background/) &&
            nextAppState === "active"
          ) {
            notificationService.resetBadgeCount();
          }
          appState.current = nextAppState;
        }
      );

      return () => {
        appStateSubscription.remove();
        if (notificationCleanup) notificationCleanup();
      };
    };

    initializeApp();
  }, [loaded]);

  useEffect(() => {
    const captureReferral = async (url) => {
      const code = extractReferralCode(url);
      if (code) await savePendingReferral(code);
    };

    Linking.getInitialURL().then(captureReferral);
    const subscription = Linking.addEventListener("url", ({ url }) => {
      captureReferral(url);
    });

    return () => subscription.remove();
  }, []);

  if (!loaded) return null;

  // The launch animation plays from the first frame, over the update check
  // and sign-in restore, and leaves once both it and the app are done.
  return (
    <View style={{ flex: 1 }}>
      {updateChecked && (
        <ProvidersWrapper>
          <MainLayout />
          <Toast />
          <ReviewPromptWrapper />
          <ProfilePromptsGate />
          <AppUpdateGate />
        </ProvidersWrapper>
      )}
      <LaunchOverlay />
    </View>
  );
}