import React, { useState } from "react";
import { ScrollView, Linking, Alert } from "react-native";
import Text from "../../../components/ui/typography/BaseText";
import TextInput from "../../../components/ui/typography/BaseTextInput";
import styles from "../../../assets/Styles/ReportAConcernStyles";
import { Button, KeyboardView } from "../../../components/ui";
import { colors } from "../../../constants/theme";

const ReportAConcern = () => {
  const [concern, setConcern] = useState("");
  const [isButtonEnabled, setIsButtonEnabled] = useState(false);

  const handleInputChange = (text) => {
    setConcern(text);

    // Update the button state based on the word count
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length; // Filter to count only non-empty words
    setIsButtonEnabled(wordCount >= 5); // Enable button if 5 or more words are present
  };

  const handleSubmit = () => {
    if (!concern.trim()) {
      Alert.alert("Error", "Please provide details for your concern.");
      return;
    }

    const subject = encodeURIComponent("Concern Report for HostelHubb");
    const body = encodeURIComponent(
      `Hello HostelHubb Team,\n\nI would like to report the following concern:\n\n${concern}\n\nBest regards,`
    );
    const email = `mailto:hostelhubbofficial@gmail.com?subject=${subject}&body=${body}`;

    Linking.openURL(email)
      .then(() => {
        Alert.alert(
          "Thank you!",
          "We would reach out to you if email was sent successfully. For immediate and urgent response, kindly connect with our customer care"
        );
        setConcern("");
        setIsButtonEnabled(false);
      })
      .catch((error) => {
        console.error("Error opening email client:", error);
        Alert.alert("Error", "Unable to open email client. Please try again.");
      });
  };

  return (
    <KeyboardView style={{ backgroundColor: styles.container.backgroundColor }}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Report A Concern</Text>
      <Text style={styles.instruction}>
        Please provide detailed information about the concern or problem you are
        facing with using Hostelhubb Software. We promise to reach out to you within the shortest possible
        time. If concern is personal to your hostel, visit your booked hostel and report to manager.
      </Text>
      <TextInput
        style={styles.input}
        multiline
        placeholder="Describe your concern here..."
        placeholderTextColor={colors.background}
        value={concern}
        onChangeText={handleInputChange}
        textAlignVertical="top"
      />
      <Button title="Send a Report" onPress={handleSubmit} disabled={!isButtonEnabled} style={styles.button} />
      </ScrollView>
    </KeyboardView>
  );
};

export default ReportAConcern;
