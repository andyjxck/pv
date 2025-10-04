import React from "react";
import AnsweringPhase from "./AnsweringPhase";
import DebatingPhase from "./DebatingPhase";
import VotingPhase from "./VotingPhase";
import ResultsPhase from "./ResultsPhase";
import { View, Text } from "react-native";

export default function LieDetectorGame({
  gameSession,
  members,
  user,
  timeLeft,
  onSubmitAnswer,
  onSubmitVote,
  onBackToLobby,
  loading,
  selectedSuspect,
}) {
  const roundData = gameSession.round_data;

  switch (roundData.phase) {
    case "answering":
      return (
        <AnsweringPhase
          roundData={roundData}
          user={user}
          members={members}
          timeLeft={timeLeft}
          onSubmitAnswer={onSubmitAnswer}
          loading={loading}
        />
      );
    case "debating":
      return (
        <DebatingPhase
          roundData={roundData}
          members={members}
          timeLeft={timeLeft}
        />
      );
    case "voting":
      return (
        <VotingPhase
          roundData={roundData}
          user={user}
          members={members}
          onSubmitVote={onSubmitVote}
          selectedSuspect={selectedSuspect}
        />
      );
    case "results":
      return (
        <ResultsPhase
          gameSession={gameSession}
          members={members}
          onBackToLobby={onBackToLobby}
        />
      );
    default:
      return (
        <View>
          <Text>Unknown phase</Text>
        </View>
      );
  }
}
