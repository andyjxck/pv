import { useState, useEffect } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { usePartyContext } from "@/utils/PartyContext";

export function useLobby() {
  const { partyId } = useLocalSearchParams();
  const {
    user,
    leaveParty,
    isLoading: isPartyContextLoading,
  } = usePartyContext();

  const [party, setParty] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPartyDetails = async () => {
    if (!partyId) return;
    try {
      const response = await fetch(`/api/parties/${partyId}`);
      if (!response.ok) {
        // If party not found or other error, redirect
        router.replace("/home");
        return;
      }
      const result = await response.json();

      if (result.success) {
        setParty(result.party);
        setChatMessages(result.party.chatMessages || []);

        const currentMember = result.party.members.find(
          (m) => m.user_id === user?.user_id,
        );
        if (currentMember) {
          setIsReady(currentMember.is_ready);
        }

        if (result.party.status === "playing" && result.party.current_game) {
          // Get the active game session for this party
          const sessionsResponse = await fetch(
            `/api/parties/${partyId}/active-game`,
          );
          if (sessionsResponse.ok) {
            const sessionsData = await sessionsResponse.json();
            if (sessionsData.success && sessionsData.sessionId) {
              router.replace(`/lobby/game/${sessionsData.sessionId}`);
              return;
            }
          }
        }
      } else {
        Alert.alert("Error", result.error);
        router.replace("/home");
      }
    } catch (error) {
      console.error("Error fetching party:", error);
      Alert.alert("Error", "Failed to load party details. Returning home.");
      router.replace("/home");
    }
  };

  useEffect(() => {
    if (user) {
      fetchPartyDetails();
    }
    const interval = setInterval(() => {
      if (user) fetchPartyDetails();
    }, 3000);
    return () => clearInterval(interval);
  }, [partyId, user]);

  const handleToggleReady = async () => {
    if (isPartyContextLoading) return;
    const newReadyState = !isReady;
    try {
      const response = await fetch(`/api/parties/${partyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          action: "toggle_ready",
          isReady: newReadyState,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setIsReady(newReadyState);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setTimeout(fetchPartyDetails, 300);
      } else {
        Alert.alert("Error", result.error);
      }
    } catch (error) {
      console.error("Error toggling ready:", error);
      Alert.alert("Error", "Failed to update ready status");
    }
  };

  const handleLeaveParty = () => {
    Alert.alert("Leave Party", "Are you sure you want to leave this party?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: async () => {
          const result = await leaveParty();
          if (result.success) {
            router.replace("/home");
          } else {
            Alert.alert("Error", result.error);
          }
        },
      },
    ]);
  };

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;
    try {
      const response = await fetch(`/api/parties/${partyId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          message: message.trim(),
        }),
      });
      if (response.ok) {
        Haptics.selectionAsync();
        setTimeout(fetchPartyDetails, 300);
        return true;
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
    return false;
  };

  const handleEmojiReaction = async (emoji) => {
    try {
      await fetch(`/api/parties/${partyId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          message: emoji,
          messageType: "emoji",
        }),
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTimeout(fetchPartyDetails, 300);
    } catch (error) {
      console.error("Error sending emoji:", error);
    }
  };

  const startGame = async (gameType) => {
    let endpoint;
    switch (gameType) {
      case "lie-detector":
        endpoint = "/api/games/lie-detector/start";
        break;
      case "draw-guess":
        endpoint = "/api/games/draw-guess/start";
        break;
      case "uno":
        endpoint = "/api/games/uno/start";
        break;
      case "ludo":
        endpoint = "/api/games/ludo/start";
        break;
      case "word-chain":
        endpoint = "/api/games/word-chain/start";
        break;
      case "rps-tournament":
        endpoint = "/api/games/rps-tournament/start";
        break;
      case "story-builder":
        endpoint = "/api/games/story-builder/start";
        break;
      default:
        Alert.alert("Error", "Unknown game type");
        return;
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partyId }),
      });
      const result = await response.json();
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.push(`/lobby/game/${result.gameSession.session_id}`);
      } else {
        Alert.alert("Error", result.error);
      }
    } catch (error) {
      console.error(`Error starting ${gameType} game:`, error);
      Alert.alert("Error", "Failed to start game");
    }
  };

  const handleStartGame = (gameType) => {
    startGame(gameType);
  };

  const handleAddBot = async () => {
    if (!isHost) {
      return { success: false, error: "Only the host can add bots" };
    }

    try {
      const response = await fetch(`/api/parties/${partyId}/bots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.user_id }),
      });
      const result = await response.json();
      if (result.success) {
        setTimeout(fetchPartyDetails, 300);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Error adding bot:", error);
      return { success: false, error: "Failed to add bot" };
    }
  };

  const handleRemoveBot = async (botId) => {
    if (!isHost) {
      return { success: false, error: "Only the host can remove bots" };
    }

    try {
      const response = await fetch(
        `/api/parties/${partyId}/bots?botId=${botId}&userId=${user.user_id}`,
        {
          method: "DELETE",
        },
      );
      const result = await response.json();
      if (result.success) {
        setTimeout(fetchPartyDetails, 300);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Error removing bot:", error);
      return { success: false, error: "Failed to remove bot" };
    }
  };

  const currentMember = party?.members.find((m) => m.user_id === user?.user_id);
  const isHost = currentMember?.is_host || false;
  const allReady = party?.members.every((m) => m.is_ready) || false;
  const canStartGame = isHost && (party?.members.length ?? 0) >= 1;

  return {
    party,
    chatMessages,
    isReady,
    isLoading: isLoading || isPartyContextLoading,
    user,
    partyId,
    isHost,
    allReady,
    canStartGame,
    handleToggleReady,
    handleLeaveParty,
    handleSendMessage,
    handleEmojiReaction,
    handleStartGame,
    handleAddBot,
    handleRemoveBot,
  };
}
