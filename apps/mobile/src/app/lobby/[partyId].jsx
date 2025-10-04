import React, { useState } from "react";
import { View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

import NightSkyBackground from "../../components/NightSkyBackground.jsx";
import { usePartyTheme } from "../../utils/partyTheme.js";
import { useLobby } from "../../hooks/useLobby.js";

import { LobbyHeader } from "../../components/lobby/LobbyHeader.jsx";
import { JoinCodePanel } from "../../components/lobby/JoinCodePanel.jsx";
import { MembersList } from "../../components/lobby/MembersList.jsx";
import BotManager from "../../components/lobby/BotManager.jsx";
import { ChatSection } from "../../components/lobby/ChatSection.jsx";
import { LobbyActions } from "../../components/lobby/LobbyActions.jsx";
import { GameSelectionModal } from "../../components/lobby/GameSelectionModal.jsx";

export default function LobbyScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const [showGameSelection, setShowGameSelection] = useState(false);

  const {
    party,
    chatMessages,
    isReady,
    isLoading,
    user,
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
  } = useLobby();

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  if (!user) {
    // useLobby hook might not have user yet, redirecting here is a safeguard
    router.replace("/auth");
    return null;
  }

  if (!party) {
    return (
      <NightSkyBackground>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_400Regular",
              color: colors.textPrimary,
              textAlign: "center",
            }}
          >
            Loading party...
          </Text>
        </View>
      </NightSkyBackground>
    );
  }

  const onStartGame = (gameType) => {
    handleStartGame(gameType);
    setShowGameSelection(false);
  };

  return (
    <NightSkyBackground>
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <LobbyHeader party={party} onLeaveParty={handleLeaveParty} />

        <JoinCodePanel joinCode={party.join_code} />

        <MembersList members={party.members} />

        <BotManager
          party={party}
          user={user}
          isHost={isHost}
          onAddBot={handleAddBot}
          onRemoveBot={handleRemoveBot}
          loading={isLoading}
        />

        <ChatSection
          chatMessages={chatMessages}
          onSendMessage={handleSendMessage}
          onSendEmoji={handleEmojiReaction}
        />

        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
          }}
        >
          <LobbyActions
            isReady={isReady}
            isHost={isHost}
            canStartGame={canStartGame}
            allReady={allReady}
            isLoading={isLoading}
            onToggleReady={handleToggleReady}
            onShowGameSelection={() => setShowGameSelection(true)}
          />
        </View>

        <GameSelectionModal
          isVisible={showGameSelection}
          onStartGame={onStartGame}
          onClose={() => setShowGameSelection(false)}
        />
      </View>
    </NightSkyBackground>
  );
}
