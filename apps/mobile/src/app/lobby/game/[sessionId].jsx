import React, { useState, useCallback } from "react";
import { View, Text, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import * as Haptics from "expo-haptics";
import NightSkyBackground from "@/components/NightSkyBackground";
import { usePartyContext } from "@/utils/PartyContext";
import { useGameSession } from "@/utils/useGameSession";
import GameHeader from "@/components/game/GameHeader";
import GameLoading from "@/components/game/GameLoading";
import LieDetectorGame from "@/components/game/lie-detector/LieDetectorGame";
import DrawGuessGame from "@/components/game/draw-guess/DrawGuessGame";
import UnoGame from "@/components/game/uno/UnoGame";
import LudoGame from "@/components/game/ludo/LudoGame";
import WordChainGame from "@/components/game/word-chain/WordChainGame";
import RPSTournamentGame from "@/components/game/rps-tournament/RPSTournamentGame";
import StoryBuilderGame from "@/components/game/story-builder/StoryBuilderGame";

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const { sessionId } = useLocalSearchParams();
  const { user } = usePartyContext();

  const [selectedSuspect, setSelectedSuspect] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const startVoting = useCallback(async () => {
    try {
      await fetch("/api/games/lie-detector/start-voting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
    } catch (error) {
      console.error("Error starting voting:", error);
    }
  }, [sessionId]);

  const {
    gameSession,
    members,
    timeLeft,
    loading: sessionLoading,
    syncing,
    fetchGameData,
  } = useGameSession(sessionId, startVoting);

  const submitAnswer = async (answer) => {
    if (!answer.trim()) {
      Alert.alert("Error", "Please enter an answer");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch("/api/games/lie-detector/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          answer: answer.trim(),
        }),
      });
      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
      Alert.alert("Error", "Failed to submit answer");
    } finally {
      setActionLoading(false);
    }
  };

  const submitDrawing = async (drawingData, finished = false) => {
    try {
      const response = await fetch("/api/games/draw-guess/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          drawingData,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchGameData();

        if (finished) {
          // Advance to guessing phase
          setTimeout(() => {
            advancePhase("start_guessing");
          }, 1000);
        }
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error submitting drawing:", error);
      Alert.alert("Error", "Failed to submit drawing");
    }
  };

  const submitGuess = async (guess) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/draw-guess/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          guess: guess.trim(),
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchGameData();
        return data; // Return result for feedback
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error submitting guess:", error);
      Alert.alert("Error", "Failed to submit guess");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  const advancePhase = async (action) => {
    try {
      const response = await fetch("/api/games/draw-guess/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          action,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error advancing phase:", error);
      Alert.alert("Error", "Failed to advance phase");
    }
  };

  const submitVote = async (suspectId) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/lie-detector/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          voterId: user.user_id,
          suspectId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSelectedSuspect(suspectId);
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error submitting vote:", error);
      Alert.alert("Error", "Failed to submit vote");
    } finally {
      setActionLoading(false);
    }
  };

  const goBackToLobby = () => {
    router.back();
  };

  // Uno game functions
  const playUnoCard = async (cardId, selectedColor = null) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/uno/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          cardId,
          selectedColor,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error playing card:", error);
      Alert.alert("Error", "Failed to play card");
    } finally {
      setActionLoading(false);
    }
  };

  const drawUnoCard = async () => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/uno/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error drawing card:", error);
      Alert.alert("Error", "Failed to draw card");
    } finally {
      setActionLoading(false);
    }
  };

  const skipUnoTurn = async () => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/uno/skip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchGameData();
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.error("Error skipping turn:", error);
      Alert.alert("Error", "Failed to skip turn");
    } finally {
      setActionLoading(false);
    }
  };

  // Ludo game functions
  const rollLudoDice = async () => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/ludo/roll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error rolling dice:", error);
      Alert.alert("Error", "Failed to roll dice");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  const moveLudoPiece = async (pieceIndex, toPosition) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/ludo/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          pieceIndex,
          toPosition,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error moving piece:", error);
      Alert.alert("Error", "Failed to move piece");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  // Word Chain game functions
  const submitWord = async (word) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/word-chain/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          word,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error submitting word:", error);
      Alert.alert("Error", "Failed to submit word");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  // RPS Tournament game functions
  const playRPSChoice = async (choice) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/rps-tournament/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          choice,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error playing RPS choice:", error);
      Alert.alert("Error", "Failed to play choice");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  const nextRPSRound = async () => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/rps-tournament/next-round", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error starting next round:", error);
      Alert.alert("Error", "Failed to start next round");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  // Story Builder game functions
  const submitSentence = async (sentence) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/games/story-builder/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userId: user.user_id,
          sentence,
        }),
      });

      const data = await response.json();
      if (data.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchGameData();
        return data;
      } else {
        Alert.alert("Error", data.error);
        return { success: false };
      }
    } catch (error) {
      console.error("Error submitting sentence:", error);
      Alert.alert("Error", "Failed to submit sentence");
      return { success: false };
    } finally {
      setActionLoading(false);
    }
  };

  const renderGameContent = () => {
    if (gameSession.game_type === "lie-detector") {
      return (
        <LieDetectorGame
          gameSession={gameSession}
          members={members}
          user={user}
          timeLeft={timeLeft}
          onSubmitAnswer={submitAnswer}
          onSubmitVote={submitVote}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
          selectedSuspect={selectedSuspect}
        />
      );
    } else if (gameSession.game_type === "draw-guess") {
      return (
        <DrawGuessGame
          gameSession={gameSession}
          members={members}
          user={user}
          timeLeft={timeLeft}
          onSubmitDrawing={submitDrawing}
          onSubmitGuess={submitGuess}
          onAdvancePhase={advancePhase}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else if (gameSession.game_type === "uno") {
      return (
        <UnoGame
          gameSession={gameSession}
          members={members}
          user={user}
          timeLeft={timeLeft}
          onPlayCard={playUnoCard}
          onDrawCard={drawUnoCard}
          onSkipTurn={skipUnoTurn}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else if (gameSession.game_type === "ludo") {
      return (
        <LudoGame
          gameSession={gameSession}
          members={members}
          user={user}
          onRollDice={rollLudoDice}
          onMovePiece={moveLudoPiece}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else if (gameSession.game_type === "word-chain") {
      return (
        <WordChainGame
          gameSession={gameSession}
          members={members}
          user={user}
          onSubmitWord={submitWord}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else if (gameSession.game_type === "rps-tournament") {
      return (
        <RPSTournamentGame
          gameSession={gameSession}
          members={members}
          user={user}
          onPlayChoice={playRPSChoice}
          onNextRound={nextRPSRound}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else if (gameSession.game_type === "story-builder") {
      return (
        <StoryBuilderGame
          gameSession={gameSession}
          members={members}
          user={user}
          onSubmitSentence={submitSentence}
          onBackToLobby={goBackToLobby}
          loading={actionLoading}
        />
      );
    } else {
      return (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: "#ffffff", fontSize: 16 }}>
            Unknown game type: {gameSession.game_type}
          </Text>
        </View>
      );
    }
  };

  if (!fontsLoaded) {
    return <GameLoading message="Loading fonts..." />;
  }

  if (!user) {
    return <GameLoading message="Please log in to continue" />;
  }

  if (sessionLoading || !gameSession) {
    return <GameLoading message="Loading game..." />;
  }

  return (
    <NightSkyBackground>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {/* Corner loading indicator when syncing or performing actions */}
        {(actionLoading || syncing) && <GameLoading isFullScreen={false} />}

        <GameHeader gameSession={gameSession} onGoBack={goBackToLobby} />
        {renderGameContent()}
      </View>
    </NightSkyBackground>
  );
}
