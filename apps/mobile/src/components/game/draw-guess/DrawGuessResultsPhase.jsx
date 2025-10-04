import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import GlassPanel from "@/components/GlassPanel";
import DrawingCanvas from "./DrawingCanvas";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function DrawGuessResultsPhase({ 
  gameSession, 
  members, 
  onBackToLobby, 
  onAdvancePhase 
}) {
  const { colors } = usePartyTheme();
  const roundData = gameSession.round_data;
  const results = roundData.results;
  const scores = gameSession.scores;

  const drawer = members.find(m => m.user_id === results.drawer_user_id);
  const correctGuessers = members.filter(m => 
    roundData.correct_guesses?.includes(m.user_id)
  );
  
  const isGameComplete = gameSession.current_round >= gameSession.total_rounds;
  const successRate = results.success_rate || 0;

  const handleNextAction = () => {
    if (isGameComplete) {
      onBackToLobby();
    } else {
      onAdvancePhase('next_round');
    }
  };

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
          {successRate > 0.7 ? "🎉 Great Communication!" : 
           successRate > 0.3 ? "🤔 Not Bad!" : 
           "😅 That Was Tricky!"}
        </Text>

        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          The drawing was:
        </Text>
        <Text
          style={{
            fontSize: 20,
            fontFamily: "Inter_700Bold",
            color: colors.accent,
            textAlign: "center",
            marginBottom: 15,
            ...createGlowStyle(colors.accent, 6),
          }}
        >
          "{results.prompt}"
        </Text>

        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
          }}
        >
          Artist: {drawer?.display_name}
        </Text>
      </GlassPanel>

      {/* Final Drawing */}
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_600SemiBold",
            color: colors.textSecondary,
            marginBottom: 10,
            textAlign: "center",
          }}
        >
          Final Artwork
        </Text>
        <DrawingCanvas
          paths={roundData.drawing_data || []}
          onPathsChange={() => {}} // Read-only
          strokeColor="#000000"
          strokeWidth={4}
        />
      </View>

      {/* Success Stats */}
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
          Round Results
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            marginBottom: 15,
          }}
        >
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontFamily: "Inter_700Bold",
                color: colors.accent,
              }}
            >
              {correctGuessers.length}
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Correct{"\n"}Guesses
            </Text>
          </View>

          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontFamily: "Inter_700Bold",
                color: colors.accent,
              }}
            >
              {results.total_guesses || 0}
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Total{"\n"}Guesses
            </Text>
          </View>

          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontFamily: "Inter_700Bold",
                color: colors.accent,
              }}
            >
              {Math.round(successRate * 100)}%
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Success{"\n"}Rate
            </Text>
          </View>
        </View>

        {correctGuessers.length > 0 && (
          <View>
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                textAlign: "center",
                marginBottom: 10,
              }}
            >
              🎯 Correct Guessers
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {correctGuessers.map((member) => (
                <View
                  key={member.user_id}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "rgba(34, 197, 94, 0.2)",
                    borderRadius: 12,
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderWidth: 1,
                    borderColor: colors.readyColor,
                  }}
                >
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      backgroundColor: member.avatar_color,
                      borderRadius: 8,
                      marginRight: 6,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 12,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.textPrimary,
                    }}
                  >
                    {member.display_name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </GlassPanel>

      {/* Scores */}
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
          {isGameComplete ? "Final Scores" : "Current Scores"}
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
        onPress={handleNextAction}
        activeOpacity={0.8}
      >
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.primaryButtonText,
          }}
        >
          {isGameComplete ? "Back to Lobby" : `Next Round (${gameSession.current_round + 1}/${gameSession.total_rounds})`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}