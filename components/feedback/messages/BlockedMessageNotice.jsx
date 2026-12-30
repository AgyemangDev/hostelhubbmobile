import React from "react";
import { View } from "react-native";
import { Button, Notice } from "../../ui";
import FadeIn from "../../ui/motion/FadeIn";
import { space } from "../../../constants/theme";

/**
 * Shown to the sender only, above the composer, when HostelHubb kept their
 * message from being delivered and sent a safety reply instead.
 * notice: { title, body, detail } from the server.
 */
export default function BlockedMessageNotice({ notice, onDismiss }) {
  if (!notice) return null;
  return (
    <FadeIn>
      <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: space.md, paddingTop: space.xs }}>
        <Notice
          tone="warning"
          icon="shield-checkmark-outline"
          title={notice.title}
          action={<Button title="OK" variant="ghost" size="sm" onPress={onDismiss} />}
        >
          {`${notice.body} ${notice.detail || ""}`.trim()}
        </Notice>
      </View>
    </FadeIn>
  );
}
