import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { CheckCircle, Circle, Play } from "lucide-react-native";
import { usePartyTheme, createGlowStyle } from "../../utils/partyTheme";

export function LobbyActions({
  isReady,
  isHost,
  canStartGame,
  allReady,
  isLoading,
  onToggleReady,
  onShowGameSelection,
}) {
  const { colors } = usePartyTheme();
  return (
    <View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <TouchableOpacity
          onPress={onToggleReady}
          style={{
            flex: 1,
            backgroundColor: isReady
              ? colors.readyColor
              : colors.secondaryButton,
            borderRadius: 16,
            padding: 16,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
          }}
          disabled={isLoading}
        >
          {isReady ? (
            <CheckCircle size={20} color={colors.textPrimary} />
          ) : (
            <Circle size={20} color={colors.textPrimary} />
          )}
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
              marginLeft: 8,
            }}
          >
            {isReady ? "Ready!" : "Ready Up"}
          </Text>
        </TouchableOpacity>

        {isHost && (
          <TouchableOpacity
            onPress={onShowGameSelection}
            style={{
              backgroundColor: canStartGame
                ? colors.primaryButton
                : colors.secondaryButton,
              borderRadius: 16,
              padding: 16,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
              opacity: canStartGame ? 1 : 0.6,
              ...(canStartGame ? createGlowStyle(colors.accent, 8) : {}),
            }}
            disabled={!canStartGame}
          >
            <Play size={20} color={colors.textPrimary} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                marginLeft: 8,
              }}
            >
              Start Game
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {isHost && !allReady && (
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: colors.textTertiary,
            textAlign: "center",
            marginTop: 8,
          }}
        >
          All players must be ready to start
        </Text>
      )}
    </View>
  );
}
