import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function ResultsPhase({ gameSession, members, onBackToLobby }) {
  const { colors } = usePartyTheme();
  const roundData = gameSession.round_data;
  const results = roundData.results;
  const scores = gameSession.scores;

  const actualLiar = members.find((m) => m.user_id === results.actual_liar);
  const mostVoted = members.find(
    (m) => m.user_id === results.most_voted_player
  );

  return (
    <View style={{ flex: 1 }}>
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <Text
          style={{
            fontSize: 24,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 15,
          }}
        >
          {results.liar_caught ? "🎉 Liar Caught!" : "😈 Liar Escaped!"}
        </Text>

        <View style={{ marginBottom: 15 }}>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            The actual liar was:
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.error,
              textAlign: "center",
            }}
          >
            {actualLiar?.display_name}
          </Text>
        </View>

        <View>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Most voted player:
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              textAlign: "center",
            }}
          >
            {mostVoted?.display_name}
          </Text>
        </View>
      </GlassPanel>

      <GlassPanel style={{ marginBottom: 20 }} opacity={0.15}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 15,
          }}
        >
          Round Scores
        </Text>

        {members.map((member) => (
          <View
            key={member.user_id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                backgroundColor: member.avatar_color,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                }}
              >
                {member.display_name?.charAt(0)?.toUpperCase()}
              </Text>
            </View>
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                flex: 1,
              }}
            >
              {member.display_name}
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.accent,
              }}
            >
              {scores[member.user_id] || 0} pts
            </Text>
          </View>
        ))}
      </GlassPanel>

      <TouchableOpacity
        style={{
          backgroundColor: colors.primaryButton,
          borderRadius: 16,
          padding: 20,
          alignItems: "center",
          ...createGlowStyle(colors.accent, 6),
        }}
        onPress={onBackToLobby}
        activeOpacity={0.8}
      >
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.primaryButtonText,
          }}
        >
          Back to Lobby
        </Text>
      </TouchableOpacity>
    </View>
  );
}
