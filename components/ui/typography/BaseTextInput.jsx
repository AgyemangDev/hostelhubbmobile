import React, { forwardRef } from "react";
import { TextInput } from "react-native";
import { withFont } from "../../../constants/fonts";

/** React Native's TextInput in the HostelHubb typeface (drop-in replacement). */
const BaseTextInput = forwardRef(function BaseTextInput({ style, ...props }, ref) {
  return <TextInput ref={ref} {...props} style={withFont(style)} />;
});

export default BaseTextInput;
