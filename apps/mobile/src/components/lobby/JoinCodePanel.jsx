import React from "react";
import { View, Text, TouchableOpacity, Alert, Share } from "react-native";
import { Copy, Share2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import * as Clipboard from "expo-clipboard";
import GlassPanel from "../GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "../../utils/partyTheme";

export function JoinCodePanel({ joinCode }) {
  const { colors } = usePartyTheme();

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(joinCode);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("Copied!", "Join code copied to clipboard");
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join my Party Hub game! Use code: ${joinCode}`,
        title: "Party Hub - Join my game!",
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  return (
    <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
      <GlassPanel style={{ alignItems: "center" }} opacity={0.2}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: colors.textSecondary,
            marginBottom: 8,
          }}
        >
          Join Code
        </Text>
        <Text
          style={{
            fontSize: 36,
            fontFamily: "Inter_700Bold",
            color: colors.accent,
            letterSpacing: 8,
            ...createTextShadow(),
            ...createGlowStyle(colors.accent, 10),
          }}
        >
          {joinCode}
        </Text>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginTop: 16,
            gap: 12,
          }}
        >
          <TouchableOpacity
            onPress={handleCopyCode}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Copy size={16} color={colors.textPrimary} />
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                marginLeft: 8,
              }}
            >
              Copy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleShare}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Share2 size={16} color={colors.textPrimary} />
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                marginLeft: 8,
              }}
            >
              Share
            </Text>
          </TouchableOpacity>
        </View>
      </GlassPanel>
    </View>
  );
}
