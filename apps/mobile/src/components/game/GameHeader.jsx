import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { usePartyTheme } from "@/utils/partyTheme";

export default function GameHeader({ gameSession, onGoBack }) {
  const { colors } = usePartyTheme();

  const getGameTitle = (gameType) => {
    if (gameType === "lie-detector") return "Lie Detector";
    if (gameType === "draw-guess") return "Draw & Guess";
    return "Game";
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
      }}
    >
      <TouchableOpacity
        onPress={onGoBack}
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
          borderColor: colors.glassBorder,
          borderRadius: 12,
          padding: 10,
          marginRight: 15,
        }}
      >
        <ArrowLeft size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 20,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
          }}
        >
          {getGameTitle(gameSession.game_type)}
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
          }}
        >
          Round {gameSession.current_round}
        </Text>
      </View>
    </View>
  );
}
