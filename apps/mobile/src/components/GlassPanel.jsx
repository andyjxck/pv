import React from "react";
import { View, TouchableOpacity } from "react-native";
import {
  usePartyTheme,
  createGlassStyle,
  createUltraGlassStyle,
  createGlowStyle,
} from "../utils/partyTheme";

export default function GlassPanel({
  children,
  style,
  onPress,
  opacity = 0.08, // Much more subtle default
  blur = 20,
  borderOpacity = 0.15,
  ultra = false,
  glow = false,
  glowColor,
  borderRadius = 20,
  ...props
}) {
  const { colors } = usePartyTheme();

  const glassStyle = ultra
    ? createUltraGlassStyle(opacity, blur, borderOpacity)
    : createGlassStyle(opacity, blur, borderOpacity);
  const glowStyle = glow
    ? createGlowStyle(glowColor || "rgba(255, 255, 255, 0.2)", 8, 0.2)
    : {};

  const Component = onPress ? TouchableOpacity : View;

  return (
    <Component
      style={[
        glassStyle,
        glowStyle,
        {
          borderRadius: borderRadius,
          padding: 20,
          position: "relative",
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.9 : 1}
      {...props}
    >
      {/* Subtle inner highlight for realistic glass */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          borderTopLeftRadius: borderRadius,
          borderTopRightRadius: borderRadius,
        }}
      />
      {children}
    </Component>
  );
}
