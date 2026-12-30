import React, { useContext, useState } from "react";
import { Alert, Image, Share, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { LabeledIconButton, PressableScale } from "../../ui";
import { UserContext } from "../../../context/UserContext";
import market from "../../../services/hubclipsMarket";
import { useFavorites } from "../../../context/FavoritesContext";
import { shareUrl } from "../../../utils/links";
import { clipShare } from "../../../utils/shareText";
import { colors } from "../../../constants/theme";

/** The column on the right of a clip: poster, Save, views, Share and Message. */
export default function RightActions({ frontImage, views, clipId, clip }) {
  const { isClipFavorite, toggleClipFavorite } = useFavorites();
  const saved = clipId ? isClipFavorite(clipId) : false;
  const router = useRouter();
  const { user } = useContext(UserContext);
  const [opening, setOpening] = useState(false);
  const posterId = clip?.poster_id;
  const isMine = Boolean(user?.uid && posterId === user.uid);

  // Questions go through HostelHubb chat, never straight to a phone number.
  const handleMessage = async () => {
    if (!user) {
      Alert.alert("Sign in to message", "Sign in to ask about this room. Your chat stays on HostelHubb.");
      return;
    }
    if (opening) return;
    // Your own clip, or a clip with no known poster: open your inbox instead.
    if (!posterId || isMine) {
      router.push("/messages");
      return;
    }
    setOpening(true);
    try {
      const conversation = await market.openChat(clipId);
      router.push(`/messages/${conversation.id}`);
    } catch (e) {
      Alert.alert("Couldn't open the chat", e.message);
    } finally {
      setOpening(false);
    }
  };

  const handleShare = async () => {
    if (!clipId) return;
    const url = shareUrl.clip(clipId);
    try {
      const { title, message } = clipShare(clip, url);
      await Share.share({ title, message }, { subject: title, dialogTitle: title });
    } catch {}
  };

  return (
    <View style={styles.column}>
      {posterId ? (
        <PressableScale onPress={() => router.push(`/hubclips/profile/${posterId}`)} accessibilityRole="button" accessibilityLabel="See who posted this">
          <Image source={{ uri: frontImage }} style={styles.poster} />
        </PressableScale>
      ) : (
        <Image source={{ uri: frontImage }} style={styles.poster} />
      )}
      {clipId ? (
        <LabeledIconButton
          variant="onVideo"
          icon="heart-outline"
          selectedIcon="heart"
          selectedColor="#FF385C"
          selected={saved}
          size={30}
          label={saved ? "Saved" : "Save"}
          accessibilityLabel={saved ? "Remove from saved" : "Save this clip"}
          onPress={() => toggleClipFavorite(clipId)}
        />
      ) : null}
      <LabeledIconButton variant="onVideo" icon="eye-outline" size={26} label={String(views ?? "")} />
      {clipId ? (
        <LabeledIconButton variant="onVideo" icon="paper-plane-outline" size={26} label="Share" accessibilityLabel="Share this clip" onPress={handleShare} />
      ) : null}
      {clipId ? (
        <LabeledIconButton
          variant="onVideo"
          icon="chatbubble-ellipses-outline"
          size={26}
          label="Message"
          accessibilityLabel={posterId && !isMine ? "Message the poster about this room" : "Open your messages"}
          onPress={handleMessage}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: "center", gap: 22 },
  poster: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: colors.surface, backgroundColor: "rgba(0,0,0,0.3)" },
});
