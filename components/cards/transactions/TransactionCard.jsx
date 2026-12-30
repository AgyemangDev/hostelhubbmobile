import React from "react";
import { View, StyleSheet } from "react-native";
import Text from "../../ui/typography/BaseText";
import { colors } from "../../../constants/theme";

const TransactionCard = ({
  method,
  amount,
  created_at,
  status,
  formatDate,
}) => {
  const amountColor = status === "pending" ? "red" : "green";

  const getTitle = () => {
    switch (method) {
      case "Hostel Payment":
      case "Video Booking Payment":
        return `Payment for Accommodation`;
      case "HostelHubb Payment":
        return "Hostelhubb Subscription";
      case "Storage Payment":
        return "Storage Payment";
      case "Laundry Payment":
        return "Laundry Payment";
      case "Transport Booking":
        return "Bus Ticket";
      case "Referral Bonus":
      case "Storage Referral Bonus":
        return "Referral Bonus";
      case "Deposit":
        return "Deposit to Wallet";
      case "Shop Purchase":
        return "Shop Purchase";
      case "Withdrawal":
        return "Withdrawal from Wallet";
      case "Subscription":
        return "6 Months Subscription";       
      default:
        // Never guess: an unknown type used to show as "Referral Bonus".
        return method || "Payment";
    }
  };

  return (
    <View style={styles.transactionCard}>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionTitle}>{getTitle()}</Text>

        {created_at && (
          <Text style={styles.transactionDate}>
            {formatDate(created_at)}
          </Text>
        )}
      </View>

      <View style={styles.transactionInfo}>
        <Text style={[styles.transactionAmount, { color: amountColor }]}>
          ₵{Number(amount).toLocaleString()}
        </Text>
        <Text style={[styles.transactionStatus, { color: amountColor }]}>
          ({status.charAt(0).toUpperCase() + status.slice(1)})
        </Text>
      </View>
    </View>
  );
};

export default TransactionCard;

const styles = StyleSheet.create({
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  transactionDetails: {
    flex: 1,
    paddingRight: 10,
  },

  transactionTitle: {
    fontSize: 15.5,
    fontWeight: "600",
    color: colors.text,
  },

  transactionDate: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },

  transactionInfo: {
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: 90,
  },

  transactionAmount: {
    fontSize: 15.5,
    fontWeight: "700",
  },

  transactionStatus: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: "500",
  },
});