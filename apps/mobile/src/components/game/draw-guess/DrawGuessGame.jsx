import React from "react";
import DrawingPhase from "./DrawingPhase";
import GuessingPhase from "./GuessingPhase";
import DrawGuessResultsPhase from "./DrawGuessResultsPhase";
import { View, Text } from "react-native";
import { usePartyTheme } from "@/utils/partyTheme";

export default function DrawGuessGame({
  gameSession,
  members,
  user,
  timeLeft,
  onSubmitDrawing,
  onSubmitGuess,
  onAdvancePhase,
  onBackToLobby,
  loading,
}) {
  const { colors } = usePartyTheme();
  const roundData = gameSession.round_data;

  switch (roundData.phase) {
    case "drawing":
      return (
        <DrawingPhase
          roundData={roundData}
          user={user}
          members={members}
          timeLeft={timeLeft}
          onSubmitDrawing={onSubmitDrawing}
          loading={loading}
        />
      );
    case "guessing":
      return (
        <GuessingPhase
          roundData={roundData}
          user={user}
          members={members}
          timeLeft={timeLeft}
          onSubmitGuess={onSubmitGuess}
          loading={loading}
        />
      );
    case "results":
      return (
        <DrawGuessResultsPhase
          gameSession={gameSession}
          members={members}
          onBackToLobby={onBackToLobby}
          onAdvancePhase={onAdvancePhase}
        />
      );
    default:
      return (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text
            style={{
              color: colors.textPrimary,
              fontSize: 16,
              fontFamily: "Inter_400Regular",
            }}
          >
            Unknown phase: {roundData.phase}
          </Text>
        </View>
      );
  }
}
