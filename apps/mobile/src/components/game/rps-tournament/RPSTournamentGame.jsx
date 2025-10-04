import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Trophy, Clock, Zap, Users } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import GlassPanel from '@/components/GlassPanel';
import { usePartyTheme, createTextShadow, createGlowStyle } from '@/utils/partyTheme';

export default function RPSTournamentGame({ 
  gameSession, 
  members, 
  user, 
  onPlayChoice,
  onNextRound,
  onBackToLobby, 
  loading 
}) {
  const { colors } = usePartyTheme();
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [timeLeft, setTimeLeft] = useState(10);

  const gameData = gameSession.round_data;
  const myMatchup = gameData.currentMatchups?.find(
    m => m.player1 === user.user_id || m.player2 === user.user_id
  );
  const isInActiveMatch = myMatchup && !myMatchup.winner;
  const hasPlayedThisRound = myMatchup?.choices?.[user.user_id];

  useEffect(() => {
    if (gameData.gameState === 'playing' && gameData.roundStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameData.roundStartTime) / 1000);
        const remaining = Math.max(0, 10 - elapsed);
        setTimeLeft(remaining);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameData.roundStartTime, gameData.gameState]);

  const handlePlayChoice = async (choice) => {
    if (!isInActiveMatch || hasPlayedThisRound || loading) return;

    try {
      await onPlayChoice(choice);
      setSelectedChoice(choice);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error playing choice:', error);
    }
  };

  const getChoiceEmoji = (choice) => {
    switch (choice) {
      case 'rock': return '🪨';
      case 'paper': return '📄';
      case 'scissors': return '✂️';
      case 'bye': return '⭐';
      default: return '❓';
    }
  };

  const getWinnerText = (matchup) => {
    if (matchup.winner === null) return 'In Progress...';
    if (matchup.player2 === null) return 'Bye - Automatic Win';
    
    const winner = gameData.players[matchup.winner];
    return `${winner.display_name} wins!`;
  };

  const getRemainingPlayers = () => {
    return gameData.activePlayers.length;
  };

  const renderMatchupCard = (matchup, index) => {
    const player1 = gameData.players[matchup.player1];
    const player2 = matchup.player2 ? gameData.players[matchup.player2] : null;
    const isMyMatch = matchup.player1 === user.user_id || matchup.player2 === user.user_id;

    return (
      <GlassPanel 
        key={index} 
        style={{ 
          marginBottom: 12,
          borderWidth: isMyMatch ? 2 : 1,
          borderColor: isMyMatch ? colors.accent : 'rgba(255, 255, 255, 0.2)'
        }} 
        opacity={isMyMatch ? 0.25 : 0.15}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Player 1 */}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <View style={{
              width: 40,
              height: 40,
              backgroundColor: player1.avatar_color,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
              borderWidth: 2,
              borderColor: 'white'
            }}>
              {player1.avatar_emoji ? (
                <Text style={{ fontSize: 20 }}>{player1.avatar_emoji}</Text>
              ) : (
                <Text style={{
                  fontSize: 16,
                  fontFamily: 'Inter_700Bold',
                  color: 'white'
                }}>
                  {player1.display_name[0]?.toUpperCase()}
                </Text>
              )}
            </View>
            <Text style={{
              fontSize: 14,
              fontFamily: 'Inter_600SemiBold',
              color: colors.textPrimary,
              textAlign: 'center',
              marginBottom: 4
            }}>
              {player1.display_name}
            </Text>
            <Text style={{ fontSize: 24 }}>
              {matchup.choices[matchup.player1] ? 
                getChoiceEmoji(matchup.choices[matchup.player1]) : 
                '❓'
              }
            </Text>
          </View>

          {/* VS or Result */}
          <View style={{ alignItems: 'center', paddingHorizontal: 16 }}>
            {matchup.winner ? (
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 20, marginBottom: 4 }}>🏆</Text>
                <Text style={{
                  fontSize: 12,
                  fontFamily: 'Inter_600SemiBold',
                  color: colors.accent,
                  textAlign: 'center'
                }}>
                  {getWinnerText(matchup)}
                </Text>
              </View>
            ) : (
              <Text style={{
                fontSize: 18,
                fontFamily: 'Inter_700Bold',
                color: colors.textSecondary
              }}>
                VS
              </Text>
            )}
          </View>

          {/* Player 2 */}
          <View style={{ flex: 1, alignItems: 'center' }}>
            {player2 ? (
              <>
                <View style={{
                  width: 40,
                  height: 40,
                  backgroundColor: player2.avatar_color,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 8,
                  borderWidth: 2,
                  borderColor: 'white'
                }}>
                  {player2.avatar_emoji ? (
                    <Text style={{ fontSize: 20 }}>{player2.avatar_emoji}</Text>
                  ) : (
                    <Text style={{
                      fontSize: 16,
                      fontFamily: 'Inter_700Bold',
                      color: 'white'
                    }}>
                      {player2.display_name[0]?.toUpperCase()}
                    </Text>
                  )}
                </View>
                <Text style={{
                  fontSize: 14,
                  fontFamily: 'Inter_600SemiBold',
                  color: colors.textPrimary,
                  textAlign: 'center',
                  marginBottom: 4
                }}>
                  {player2.display_name}
                </Text>
                <Text style={{ fontSize: 24 }}>
                  {matchup.choices[matchup.player2] ? 
                    getChoiceEmoji(matchup.choices[matchup.player2]) : 
                    '❓'
                  }
                </Text>
              </>
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Text style={{ fontSize: 40, marginBottom: 8 }}>⭐</Text>
                <Text style={{
                  fontSize: 14,
                  fontFamily: 'Inter_600SemiBold',
                  color: colors.textSecondary,
                  textAlign: 'center'
                }}>
                  Bye
                </Text>
              </View>
            )}
          </View>
        </View>
      </GlassPanel>
    );
  };

  if (gameData.gameState === 'finished') {
    const winner = gameData.players[gameData.winner];
    
    return (
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, justifyContent: 'center', minHeight: '100%' }}
        showsVerticalScrollIndicator={false}
      >
        <GlassPanel style={{ alignItems: 'center', marginBottom: 20 }} opacity={0.3}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>👑</Text>
          <Text style={{
            fontSize: 24,
            fontFamily: 'Inter_700Bold',
            color: colors.textPrimary,
            textAlign: 'center',
            marginBottom: 8,
            ...createTextShadow()
          }}>
            Tournament Champion!
          </Text>
          <Text style={{
            fontSize: 18,
            fontFamily: 'Inter_600SemiBold',
            color: colors.accent,
            textAlign: 'center',
            marginBottom: 24
          }}>
            {winner.display_name} wins the tournament!
          </Text>
        </GlassPanel>

        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
            ...createGlowStyle(colors.accent, 6)
          }}
          onPress={onBackToLobby}
        >
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_600SemiBold',
            color: 'white',
            ...createTextShadow()
          }}>
            Back to Lobby
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      {/* Game Header */}
      <GlassPanel style={{ marginBottom: 20, alignItems: 'center' }} opacity={0.2}>
        <Text style={{
          fontSize: 20,
          fontFamily: 'Inter_700Bold',
          color: colors.textPrimary,
          marginBottom: 8,
          ...createTextShadow()
        }}>
          ✂️ RPS Tournament
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Users size={16} color={colors.textSecondary} />
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_400Regular',
            color: colors.textSecondary,
            marginLeft: 4
          }}>
            Round {gameData.currentRound} • {getRemainingPlayers()} players left
          </Text>
        </View>
      </GlassPanel>

      {/* Timer & Status */}
      {gameData.gameState === 'playing' && (
        <GlassPanel style={{ marginBottom: 20, alignItems: 'center' }} opacity={0.25}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Clock size={20} color={timeLeft <= 3 ? colors.error : colors.accent} />
            <Text style={{
              fontSize: 24,
              fontFamily: 'Inter_700Bold',
              color: timeLeft <= 3 ? colors.error : colors.accent,
              marginLeft: 8,
              ...createTextShadow()
            }}>
              {timeLeft}
            </Text>
          </View>
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_400Regular',
            color: colors.textSecondary,
            textAlign: 'center'
          }}>
            Make your choice!
          </Text>
        </GlassPanel>
      )}

      {/* Choice Selection */}
      {isInActiveMatch && !hasPlayedThisRound && gameData.gameState === 'playing' && (
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_700Bold',
            color: colors.textPrimary,
            marginBottom: 16,
            textAlign: 'center',
            ...createTextShadow()
          }}>
            Your Turn!
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            {['rock', 'paper', 'scissors'].map((choice) => (
              <TouchableOpacity
                key={choice}
                style={{
                  backgroundColor: selectedChoice === choice ? 
                    colors.accent : 'rgba(255, 255, 255, 0.15)',
                  borderRadius: 16,
                  padding: 20,
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: selectedChoice === choice ? 
                    colors.accent : 'rgba(255, 255, 255, 0.3)',
                  ...createGlowStyle(selectedChoice === choice ? colors.accent : 'transparent', 6)
                }}
                onPress={() => handlePlayChoice(choice)}
                disabled={loading}
              >
                <Text style={{ fontSize: 40, marginBottom: 8 }}>
                  {getChoiceEmoji(choice)}
                </Text>
                <Text style={{
                  fontSize: 14,
                  fontFamily: 'Inter_600SemiBold',
                  color: 'white',
                  textTransform: 'capitalize'
                }}>
                  {choice}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassPanel>
      )}

      {/* Waiting Message */}
      {(!isInActiveMatch || hasPlayedThisRound) && gameData.gameState === 'playing' && (
        <GlassPanel style={{ marginBottom: 20, alignItems: 'center' }} opacity={0.2}>
          <Text style={{ fontSize: 32, marginBottom: 8 }}>⏳</Text>
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_600SemiBold',
            color: colors.textSecondary,
            textAlign: 'center'
          }}>
            {!isInActiveMatch ? 
              "You're not in this round" : 
              "Waiting for other players..."
            }
          </Text>
        </GlassPanel>
      )}

      {/* Current Matchups */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.15}>
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_700Bold',
            color: colors.textPrimary,
            marginBottom: 16,
            textAlign: 'center',
            ...createTextShadow()
          }}>
            🥊 Current Matchups
          </Text>
          {gameData.currentMatchups?.map((matchup, index) => 
            renderMatchupCard(matchup, index)
          )}
        </GlassPanel>

        {/* Next Round Button for Host */}
        {gameData.gameState === 'results' && (
          <TouchableOpacity
            style={{
              backgroundColor: colors.accent,
              borderRadius: 16,
              paddingVertical: 16,
              alignItems: 'center',
              marginBottom: 20,
              ...createGlowStyle(colors.accent, 6)
            }}
            onPress={onNextRound}
            disabled={loading}
          >
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_600SemiBold',
              color: 'white',
              ...createTextShadow()
            }}>
              Next Round
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}