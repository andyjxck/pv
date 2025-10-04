import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Dimensions, Alert } from "react-native";
import {
  Dice1,
  Dice2,
  Dice3,
  Dice4,
  Dice5,
  Dice6,
  RotateCcw,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import GlassPanel from "@/components/GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "@/utils/partyTheme";

const { width, height } = Dimensions.get("window");

export default function LudoGame({
  gameSession,
  members,
  user,
  onRollDice,
  onMovePiece,
  onBackToLobby,
  loading,
}) {
  const { colors } = usePartyTheme();
  const [boardSize, setBoardSize] = useState(
    Math.min(width - 40, height - 200),
  );
  const [selectedPiece, setSelectedPiece] = useState(null);

  const gameData = gameSession.round_data;
  const currentPlayer = gameData.players[gameData.currentPlayerId];
  const isMyTurn = gameData.currentPlayerId === user.user_id;
  const myPlayer = gameData.players[user.user_id];

  useEffect(() => {
    const updateBoardSize = () => {
      const { width: newWidth, height: newHeight } = Dimensions.get("window");
      setBoardSize(Math.min(newWidth - 100, newHeight - 100));
    };

    const subscription = Dimensions.addEventListener("change", updateBoardSize);
    updateBoardSize();

    return () => subscription?.remove();
  }, []);

  const handleRollDice = async () => {
    if (!isMyTurn || gameData.gameState !== "waiting_for_roll" || loading)
      return;

    try {
      await onRollDice();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      console.error("Error rolling dice:", error);
    }
  };

  const handlePieceMove = async (pieceIndex, toPosition) => {
    if (!isMyTurn || gameData.gameState !== "waiting_for_move" || loading)
      return;

    try {
      await onMovePiece(pieceIndex, toPosition);
      setSelectedPiece(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error moving piece:", error);
    }
  };

  const getDiceIcon = (value) => {
    const iconProps = { size: 32, color: "white" };
    switch (value) {
      case 1:
        return <Dice1 {...iconProps} />;
      case 2:
        return <Dice2 {...iconProps} />;
      case 3:
        return <Dice3 {...iconProps} />;
      case 4:
        return <Dice4 {...iconProps} />;
      case 5:
        return <Dice5 {...iconProps} />;
      case 6:
        return <Dice6 {...iconProps} />;
      default:
        return null;
    }
  };

  const getPlayerColor = (color) => {
    const colorMap = {
      red: "#EF4444",
      blue: "#3B82F6",
      green: "#10B981",
      yellow: "#F59E0B",
    };
    return colorMap[color] || "#6B7280";
  };

  const getBoardPosition = (position, playerColor) => {
    if (position === "home") return null;
    if (position === "finished") return null;
    if (typeof position === "string" && position.startsWith("home_"))
      return null;

    const cellSize = boardSize / 15;

    // Calculate x, y coordinates for board position
    if (position < 13) {
      // Bottom row
      return {
        x: (6 + position) * cellSize,
        y: 8 * cellSize,
      };
    } else if (position < 26) {
      // Right column
      const pos = position - 13;
      return {
        x: 14 * cellSize,
        y: (8 - pos) * cellSize,
      };
    } else if (position < 39) {
      // Top row
      const pos = position - 26;
      return {
        x: (8 - pos) * cellSize,
        y: 0,
      };
    } else {
      // Left column
      const pos = position - 39;
      return {
        x: 0,
        y: pos * cellSize,
      };
    }
  };

  const renderBoard = () => {
    const cellSize = boardSize / 15;

    return (
      <View
        style={{
          width: boardSize,
          height: boardSize,
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          borderRadius: 16,
          borderWidth: 2,
          borderColor: "rgba(255, 255, 255, 0.3)",
          position: "relative",
        }}
      >
        {/* Board grid background */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            flexDirection: "row",
            flexWrap: "wrap",
          }}
        >
          {Array.from({ length: 225 }).map((_, index) => {
            const row = Math.floor(index / 15);
            const col = index % 15;
            const isPath =
              (row === 8 && (col < 6 || col > 8)) ||
              (col === 6 && row !== 6 && row !== 7 && row !== 8) ||
              (col === 8 && row !== 6 && row !== 7 && row !== 8) ||
              (row === 6 && (col < 6 || col > 8)) ||
              (row === 0 && col >= 6 && col <= 8) ||
              (row === 14 && col >= 6 && col <= 8);

            const isHomeArea =
              (row >= 1 && row <= 5 && col >= 1 && col <= 5) ||
              (row >= 9 && row <= 13 && col >= 1 && col <= 5) ||
              (row >= 1 && row <= 5 && col >= 9 && col <= 13) ||
              (row >= 9 && row <= 13 && col >= 9 && col <= 13);

            return (
              <View
                key={index}
                style={{
                  width: cellSize,
                  height: cellSize,
                  borderWidth: 0.5,
                  borderColor: "rgba(255, 255, 255, 0.1)",
                  backgroundColor: isPath
                    ? "rgba(255, 255, 255, 0.2)"
                    : isHomeArea
                      ? "rgba(255, 255, 255, 0.05)"
                      : "transparent",
                }}
              />
            );
          })}
        </View>

        {/* Player pieces */}
        {Object.values(gameData.players).map((player) =>
          player.pieces.map((piece, pieceIndex) => {
            if (!piece.isInPlay && piece.position === "home") {
              // Piece in starting area
              const homePositions = {
                red: { x: 2 * cellSize, y: 10 * cellSize },
                blue: { x: 10 * cellSize, y: 2 * cellSize },
                green: { x: 2 * cellSize, y: 2 * cellSize },
                yellow: { x: 10 * cellSize, y: 10 * cellSize },
              };

              const basePos = homePositions[player.color];
              const offsetX = (pieceIndex % 2) * cellSize * 1.5;
              const offsetY = Math.floor(pieceIndex / 2) * cellSize * 1.5;

              return (
                <TouchableOpacity
                  key={`${player.user_id}-${pieceIndex}`}
                  style={{
                    position: "absolute",
                    left: basePos.x + offsetX,
                    top: basePos.y + offsetY,
                    width: cellSize * 0.8,
                    height: cellSize * 0.8,
                    borderRadius: (cellSize * 0.8) / 2,
                    backgroundColor: getPlayerColor(player.color),
                    borderWidth: 2,
                    borderColor: "white",
                    ...createGlowStyle(getPlayerColor(player.color), 4, 0.6),
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onPress={() => {
                    if (
                      player.user_id === user.user_id &&
                      gameData.gameState === "waiting_for_move"
                    ) {
                      const moveOption = gameData.moveOptions.find(
                        (opt) => opt.pieceIndex === pieceIndex,
                      );
                      if (moveOption) {
                        handlePieceMove(pieceIndex, moveOption.toPosition);
                      }
                    }
                  }}
                >
                  {player.avatar_emoji && (
                    <Text style={{ fontSize: cellSize * 0.3 }}>
                      {player.avatar_emoji}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            } else if (piece.isInPlay && typeof piece.position === "number") {
              // Piece on board
              const boardPos = getBoardPosition(piece.position, player.color);
              if (!boardPos) return null;

              return (
                <TouchableOpacity
                  key={`${player.user_id}-${pieceIndex}`}
                  style={{
                    position: "absolute",
                    left: boardPos.x + cellSize * 0.1,
                    top: boardPos.y + cellSize * 0.1,
                    width: cellSize * 0.8,
                    height: cellSize * 0.8,
                    borderRadius: (cellSize * 0.8) / 2,
                    backgroundColor: getPlayerColor(player.color),
                    borderWidth: 2,
                    borderColor: "white",
                    ...createGlowStyle(getPlayerColor(player.color), 4, 0.6),
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onPress={() => {
                    if (
                      player.user_id === user.user_id &&
                      gameData.gameState === "waiting_for_move"
                    ) {
                      const moveOption = gameData.moveOptions.find(
                        (opt) => opt.pieceIndex === pieceIndex,
                      );
                      if (moveOption) {
                        handlePieceMove(pieceIndex, moveOption.toPosition);
                      }
                    }
                  }}
                >
                  {player.avatar_emoji && (
                    <Text style={{ fontSize: cellSize * 0.3 }}>
                      {player.avatar_emoji}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            }
            return null;
          }),
        )}
      </View>
    );
  };

  if (gameData.gameState === "finished") {
    const winner = gameData.players[gameData.winner];
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <GlassPanel
          style={{ alignItems: "center", maxWidth: 350 }}
          opacity={0.3}
        >
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🏆</Text>
          <Text
            style={{
              fontSize: 24,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 8,
              ...createTextShadow(),
            }}
          >
            Game Over!
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_600SemiBold",
              color: getPlayerColor(winner.color),
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            {winner.display_name} wins!
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.accent,
              borderRadius: 16,
              paddingVertical: 12,
              paddingHorizontal: 24,
              ...createGlowStyle(colors.accent, 6),
            }}
            onPress={onBackToLobby}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_600SemiBold",
                color: "white",
                ...createTextShadow(),
              }}
            >
              Back to Lobby
            </Text>
          </TouchableOpacity>
        </GlassPanel>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Game board */}
        <View style={{ flex: 1, alignItems: "center" }}>{renderBoard()}</View>

        {/* Side panel */}
        <View style={{ width: 200, marginLeft: 16 }}>
          {/* Current player indicator */}
          <GlassPanel
            style={{ marginBottom: 16, alignItems: "center" }}
            opacity={0.2}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                marginBottom: 8,
                ...createTextShadow(),
              }}
            >
              Current Turn
            </Text>
            <View
              style={{
                width: 40,
                height: 40,
                backgroundColor: getPlayerColor(currentPlayer.color),
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 8,
                borderWidth: 2,
                borderColor: "white",
                ...createGlowStyle(getPlayerColor(currentPlayer.color), 6),
              }}
            >
              {currentPlayer.avatar_emoji && (
                <Text style={{ fontSize: 20 }}>
                  {currentPlayer.avatar_emoji}
                </Text>
              )}
            </View>
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              {currentPlayer.display_name}
            </Text>
          </GlassPanel>

          {/* Dice */}
          <GlassPanel
            style={{ alignItems: "center", marginBottom: 16 }}
            opacity={0.2}
          >
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginBottom: 12,
              }}
            >
              Dice
            </Text>

            {gameData.diceValue ? (
              <View
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.3)",
                  alignItems: "center",
                }}
              >
                {getDiceIcon(gameData.diceValue)}
                <Text
                  style={{
                    fontSize: 18,
                    fontFamily: "Inter_700Bold",
                    color: "white",
                    marginTop: 8,
                  }}
                >
                  {gameData.diceValue}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={{
                  backgroundColor:
                    isMyTurn && gameData.gameState === "waiting_for_roll"
                      ? colors.accent
                      : "rgba(255, 255, 255, 0.1)",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor:
                    isMyTurn && gameData.gameState === "waiting_for_roll"
                      ? colors.accent
                      : "rgba(255, 255, 255, 0.2)",
                  alignItems: "center",
                  opacity:
                    isMyTurn && gameData.gameState === "waiting_for_roll"
                      ? 1
                      : 0.5,
                  ...createGlowStyle(
                    isMyTurn && gameData.gameState === "waiting_for_roll"
                      ? colors.accent
                      : "transparent",
                    4,
                  ),
                }}
                onPress={handleRollDice}
                disabled={
                  !isMyTurn ||
                  gameData.gameState !== "waiting_for_roll" ||
                  loading
                }
              >
                <Dice1 size={32} color="white" />
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: "Inter_600SemiBold",
                    color: "white",
                    marginTop: 4,
                  }}
                >
                  {isMyTurn && gameData.gameState === "waiting_for_roll"
                    ? "Roll!"
                    : "Wait..."}
                </Text>
              </TouchableOpacity>
            )}
          </GlassPanel>

          {/* Game instructions */}
          <GlassPanel style={{ alignItems: "center" }} opacity={0.15}>
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
                lineHeight: 16,
              }}
            >
              {isMyTurn
                ? gameData.gameState === "waiting_for_roll"
                  ? "Tap the dice to roll!"
                  : "Select a piece to move"
                : `Waiting for ${currentPlayer.display_name}...`}
            </Text>
          </GlassPanel>
        </View>
      </View>
    </View>
  );
}
