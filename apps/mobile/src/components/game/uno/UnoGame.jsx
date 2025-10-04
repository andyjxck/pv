import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Clock, Users, ArrowRight, ArrowLeft } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import GlassPanel from "@/components/GlassPanel";
import UnoCard from "./UnoCard";
import ColorSelectionModal from "./ColorSelectionModal";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function UnoGame({
  gameSession,
  members,
  user,
  timeLeft,
  onPlayCard,
  onDrawCard,
  onSkipTurn,
  onBackToLobby,
  loading,
}) {
  const { colors } = usePartyTheme();
  const [selectedWildCard, setSelectedWildCard] = useState(null);
  const [showColorSelection, setShowColorSelection] = useState(false);
  
  const roundData = gameSession.round_data;
  const isMyTurn = roundData.players[roundData.current_player] === user.user_id;
  const currentPlayerMember = members.find(m => m.user_id === roundData.players[roundData.current_player]);
  const myHand = roundData.hands[user.user_id] || [];
  const topCard = roundData.discard_pile[roundData.discard_pile.length - 1];
  const deckCount = roundData.deck.length;

  if (roundData.phase === 'finished') {
    const winner = members.find(m => m.user_id === roundData.winner);
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <GlassPanel style={{ alignItems: "center" }} opacity={0.2}>
          <Text style={{ fontSize: 48, marginBottom: 20 }}>🎉</Text>
          <Text
            style={{
              fontSize: 24,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 10,
              ...createGlowStyle(colors.accent, 6),
            }}
          >
            Game Over!
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_600SemiBold",
              color: colors.accent,
              textAlign: "center",
              marginBottom: 20,
            }}
          >
            {winner?.display_name} wins!
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.primaryButton,
              borderRadius: 16,
              padding: 16,
              alignItems: "center",
              ...createGlowStyle(colors.accent, 6),
            }}
            onPress={onBackToLobby}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.primaryButtonText,
              }}
            >
              Back to Lobby
            </Text>
          </TouchableOpacity>
        </GlassPanel>
      </View>
    );
  }

  const handleCardPress = (card) => {
    if (!isMyTurn) return;
    
    Haptics.selectionAsync();
    
    if (card.type === 'wild') {
      setSelectedWildCard(card);
      setShowColorSelection(true);
    } else {
      onPlayCard(card.id);
    }
  };

  const handleColorSelection = (color) => {
    if (selectedWildCard) {
      onPlayCard(selectedWildCard.id, color);
    }
    setShowColorSelection(false);
    setSelectedWildCard(null);
  };

  const handleDrawCard = () => {
    if (!isMyTurn) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDrawCard();
  };

  const handleSkipTurn = () => {
    if (!isMyTurn || !roundData.drawn_card) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSkipTurn();
  };

  const canPlayCard = (card) => {
    if (!isMyTurn) return false;
    if (card.type === 'wild') return true;
    if (roundData.wild_color) {
      return card.color === roundData.wild_color;
    }
    return card.color === topCard.color || 
           (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) ||
           (card.type === 'action' && topCard.type === 'action' && card.value === topCard.value);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Game Status */}
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Users size={16} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginLeft: 8,
              }}
            >
              {members.length} players
            </Text>
          </View>
          
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {roundData.direction === 1 ? (
              <ArrowRight size={16} color={colors.accent} />
            ) : (
              <ArrowLeft size={16} color={colors.accent} />
            )}
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.accent,
                marginLeft: 4,
              }}
            >
              {roundData.direction === 1 ? "Clockwise" : "Counter-clockwise"}
            </Text>
          </View>
        </View>

        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_700Bold",
            color: isMyTurn ? colors.accent : colors.textPrimary,
            textAlign: "center",
            marginBottom: 8,
            ...isMyTurn ? createGlowStyle(colors.accent, 4) : {},
          }}
        >
          {isMyTurn ? "Your Turn!" : `${currentPlayerMember?.display_name}'s Turn`}
        </Text>

        {roundData.last_action && (
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            {roundData.last_action}
          </Text>
        )}
      </GlassPanel>

      {/* Game Board */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
        {/* Deck */}
        <TouchableOpacity
          onPress={handleDrawCard}
          disabled={!isMyTurn || roundData.drawn_card || deckCount === 0}
          style={{
            opacity: (!isMyTurn || roundData.drawn_card || deckCount === 0) ? 0.5 : 1,
          }}
        >
          <View style={{ alignItems: "center" }}>
            <UnoCard 
              card={{ type: 'back', value: 'deck' }}
              size="large"
            />
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginTop: 8,
              }}
            >
              Draw ({deckCount})
            </Text>
          </View>
        </TouchableOpacity>

        {/* Discard Pile / Top Card */}
        <View style={{ alignItems: "center" }}>
          <UnoCard 
            card={topCard}
            size="large"
            wildColor={roundData.wild_color}
          />
          {roundData.wild_color && (
            <View
              style={{
                backgroundColor: roundData.wild_color,
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 4,
                marginTop: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: "Inter_700Bold",
                  color: "white",
                }}
              >
                {roundData.wild_color.toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Player Hands Summary */}
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.15}>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
            marginBottom: 10,
          }}
        >
          Card Counts
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {members.map((member, index) => {
            const handSize = roundData.hands[member.user_id]?.length || 0;
            const isCurrent = roundData.players[roundData.current_player] === member.user_id;
            return (
              <View
                key={member.user_id}
                style={{
                  backgroundColor: isCurrent ? colors.accent : "rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  margin: 4,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 12, marginRight: 4 }}>{member.avatar_emoji}</Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: "Inter_600SemiBold",
                    color: isCurrent ? "white" : colors.textSecondary,
                  }}
                >
                  {member.display_name}: {handSize}
                </Text>
              </View>
            );
          })}
        </View>
      </GlassPanel>

      {/* My Hand */}
      <Text
        style={{
          fontSize: 16,
          fontFamily: "Inter_700Bold",
          color: colors.textPrimary,
          marginBottom: 10,
        }}
      >
        Your Hand ({myHand.length} cards)
      </Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 10 }}
      >
        {myHand.map((card, index) => (
          <TouchableOpacity
            key={card.id}
            onPress={() => handleCardPress(card)}
            disabled={!canPlayCard(card)}
            style={{
              marginRight: 10,
              opacity: canPlayCard(card) ? 1 : 0.5,
            }}
          >
            <UnoCard card={card} size="medium" />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Action Buttons */}
      {isMyTurn && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
          {roundData.drawn_card && (
            <TouchableOpacity
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                borderRadius: 12,
                padding: 12,
                flex: 1,
                alignItems: "center",
              }}
              onPress={handleSkipTurn}
              disabled={loading}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                  color: colors.textPrimary,
                }}
              >
                Skip Turn
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <ColorSelectionModal
        isVisible={showColorSelection}
        onSelectColor={handleColorSelection}
        onClose={() => {
          setShowColorSelection(false);
          setSelectedWildCard(null);
        }}
      />
    </View>
  );
}