import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import GlassPanel from "../GlassPanel";
import { usePartyTheme, createTextShadow } from "../../utils/partyTheme";

const GameOption = ({
  emoji,
  title,
  description,
  details,
  onPress,
  disabled = false,
}) => {
  const { colors } = usePartyTheme();
  return (
    <TouchableOpacity
      style={{
        backgroundColor: disabled
          ? "rgba(255, 255, 255, 0.08)"
          : "rgba(255, 255, 255, 0.15)",
        borderWidth: 1,
        borderColor: disabled ? "rgba(255, 255, 255, 0.1)" : colors.glassBorder,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        alignItems: "center",
        opacity: disabled ? 0.6 : 1,
      }}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled}
    >
      <Text style={{ fontSize: 32, marginBottom: 8 }}>{emoji}</Text>
      <Text
        style={{
          fontSize: 18,
          fontFamily: "Inter_700Bold",
          color: disabled ? colors.textSecondary : colors.textPrimary,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 14,
          fontFamily: "Inter_400Regular",
          color: colors.textSecondary,
          textAlign: "center",
          lineHeight: 20,
        }}
      >
        {description}
      </Text>
      <Text
        style={{
          fontSize: 12,
          fontFamily: "Inter_600SemiBold",
          color: disabled ? colors.textTertiary : colors.accent,
          marginTop: 8,
        }}
      >
        {details}
      </Text>
    </TouchableOpacity>
  );
};

export function GameSelectionModal({ isVisible, onStartGame, onClose }) {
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
      <GlassPanel style={{ width: "100%", maxWidth: 350 }} opacity={0.3}>
        <Text
          style={{
            fontSize: 24,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 20,
            ...createTextShadow(),
          }}
        >
          🎮 Choose Game
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 30,
            lineHeight: 24,
          }}
        >
          Select a mini-game to play with your party!
        </Text>

        <GameOption
          emoji="🕵️"
          title="Lie Detector"
          description="One player secretly lies while everyone else tells the truth. Vote out the liar to win!"
          details="3+ players • 5-10 minutes"
          onPress={() => onStartGame("lie-detector")}
        />

        <GameOption
          emoji="🎨"
          title="Draw & Guess"
          description="Take turns drawing prompts while others guess what you're creating!"
          details="2+ players • 10-15 minutes"
          onPress={() => onStartGame("draw-guess")}
        />

        <GameOption
          emoji="🃏"
          title="Uno"
          description="The classic card game! Match colors and numbers, use action cards strategically!"
          details="2-8 players • 15-20 minutes"
          onPress={() => onStartGame("uno")}
        />

        <GameOption
          emoji="🎲"
          title="Ludo"
          description="Classic board game! Race your pieces around the board to reach home first!"
          details="2-4 players • 10-20 minutes"
          onPress={() => onStartGame("ludo")}
        />

        <GameOption
          emoji="🔗"
          title="Word Chain"
          description="Build a chain of words! Each word must start with the last letter of the previous word."
          details="2+ players • 5-10 minutes"
          onPress={() => onStartGame("word-chain")}
        />

        <GameOption
          emoji="✂️"
          title="RPS Tournament"
          description="Rock, Paper, Scissors tournament! Battle through rounds to become champion!"
          details="3+ players • 5-8 minutes"
          onPress={() => onStartGame("rps-tournament")}
        />

        <GameOption
          emoji="📖"
          title="Story Builder"
          description="Create hilarious stories together! Each player adds one sentence to build the tale."
          details="3+ players • 8-12 minutes"
          onPress={() => onStartGame("story-builder")}
        />

        <TouchableOpacity
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderWidth: 1,
            borderColor: colors.glassBorder,
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
            marginTop: 14,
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
