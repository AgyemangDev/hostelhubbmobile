import React, { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import SettlementCard from "../../cards/hubclipps/SettlementCard";
import ReportProblemSheet from "../../sheets/hubclipps/ReportProblemSheet";
import market from "../../../services/hubclipsMarket";

/**
 * After paying for a clip: the room is secured. "I've moved in", "Report a
 * problem" and the chat with the poster.
 */
export default function HubclipStaySection({ bookingId, hubclipId }) {
  const [settlement, setSettlement] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reporting, setReporting] = useState(false);

  const load = useCallback(() => {
    market.settlement(bookingId).then(setSettlement).catch(() => {});
  }, [bookingId]);
  useEffect(load, [load]);

  const run = async (fn, done) => {
    setBusy(true);
    try {
      await fn();
      load();
      done?.();
    } catch (e) {
      Alert.alert("Something went wrong", e.message);
    } finally {
      setBusy(false);
    }
  };

  const movedIn = () =>
    Alert.alert("Have you moved in?", "Only confirm once you have the room. This can't be undone.", [
      { text: "Not yet", style: "cancel" },
      { text: "Yes, I've moved in", onPress: () => run(() => market.movedIn(bookingId), () => Alert.alert("Thanks", "Enjoy your new room.")) },
    ]);

  const openChat = hubclipId
    ? () =>
        run(async () => {
          const conversation = await market.openChat(hubclipId);
          router.push(`/messages/${conversation.id}`);
        })
    : undefined;

  if (!settlement) return null;
  return (
    <>
      <SettlementCard
        settlement={settlement}
        busy={busy}
        onMovedIn={movedIn}
        onProblem={() => setReporting(true)}
        onChat={openChat}
      />
      <ReportProblemSheet
        visible={reporting}
        busy={busy}
        onClose={() => setReporting(false)}
        onSubmit={(problem) =>
          run(() => market.reportProblem(bookingId, problem), () => {
            setReporting(false);
            Alert.alert("Problem reported", "HostelHubb will contact you. If the hostel can't give you the room you paid for, you'll get a refund.");
          })
        }
      />
    </>
  );
}
