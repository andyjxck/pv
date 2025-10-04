import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

const COLORS = [
  { name: 'red', color: '#EF4444', emoji: '❤️' },
  { name: 'blue', color: '#3B82F6', emoji: '💙' },
  { name: 'green', color: '#10B981', emoji: '💚' },
  { name: 'yellow', color: '#F59E0B', emoji: '💛' },
];

export default function ColorSelectionModal({ isVisible, onSelectColor, onClose }) {
  const { colors } = usePartyTheme();

  if (!isVisible) return null;

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
      }}
    >
      <GlassPanel style={{ width: "100%", maxWidth: 300 }} opacity={0.3}>
        <Text
          style={{
            fontSize: 20,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 8,
            ...createGlowStyle(colors.accent, 4),
          }}
        >
          🃏 Choose Color
        </Text>
        
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          Select the color for your wild card
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {COLORS.map((colorOption) => (
            <TouchableOpacity
              key={colorOption.name}
              style={{
                width: "48%",
                backgroundColor: colorOption.color,
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
                marginBottom: 12,
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.3)",
              }}
              onPress={() => onSelectColor(colorOption.name)}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 24, marginBottom: 4 }}>{colorOption.emoji}</Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_700Bold",
                  color: colorOption.name === 'yellow' ? '#000000' : '#FFFFFF',
                  textTransform: 'capitalize',
                }}
              >
                {colorOption.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderWidth: 1,
            borderColor: colors.glassBorder,
            borderRadius: 12,
            padding: 12,
            alignItems: "center",
            marginTop: 8,
          }}
          onPress={onClose}
          activeOpacity={0.8}
        >
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textSecondary,
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>
      </GlassPanel>
    </View>
  );
}