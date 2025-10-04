import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { Send, Clock, Trophy, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import GlassPanel from '@/components/GlassPanel';
import { usePartyTheme, createTextShadow, createGlowStyle } from '@/utils/partyTheme';
import KeyboardAvoidingAnimatedView from '@/components/KeyboardAvoidingAnimatedView';

export default function WordChainGame({ 
  gameSession, 
  members, 
  user, 
  onSubmitWord,
  onBackToLobby, 
  loading 
}) {
  const { colors } = usePartyTheme();
  const [currentWord, setCurrentWord] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);

  const gameData = gameSession.round_data;
  const currentPlayer = gameData.players[gameData.currentPlayerId];
  const isMyTurn = gameData.currentPlayerId === user.user_id;
  const myPlayer = gameData.players[user.user_id];

  useEffect(() => {
    if (gameData.gameState === 'active' && gameData.roundStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameData.roundStartTime) / 1000);
        const remaining = Math.max(0, 30 - elapsed);
        setTimeLeft(remaining);
        
        if (remaining === 0 && isMyTurn) {
          // Time's up, skip turn
          handleSubmitWord('');
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameData.roundStartTime, gameData.gameState, isMyTurn]);

  const handleSubmitWord = async (word = currentWord) => {
    if (!isMyTurn || gameData.gameState !== 'active' || loading) return;

    if (!word.trim()) {
      Alert.alert('Error', 'Please enter a word');
      return;
    }

    try {
      const result = await onSubmitWord(word.trim());
      if (result.success) {
        setCurrentWord('');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error('Error submitting word:', error);
    }
  };

  const getRequiredStartLetter = () => {
    if (gameData.currentWord) {
      return gameData.currentWord[gameData.currentWord.length - 1].toUpperCase();
    }
    return '';
  };

  const getPlayerScores = () => {
    return Object.values(gameData.players)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  };

  if (gameData.gameState === 'finished') {
    const winner = gameData.players[gameData.winner];
    const finalScores = getPlayerScores();
    
    return (
      <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, justifyContent: 'center', minHeight: '100%' }}
          showsVerticalScrollIndicator={false}
        >
          <GlassPanel style={{ alignItems: 'center', marginBottom: 20 }} opacity={0.3}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🏁</Text>
            <Text style={{
              fontSize: 24,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              textAlign: 'center',
              marginBottom: 8,
              ...createTextShadow()
            }}>
              Game Complete!
            </Text>
            <Text style={{
              fontSize: 18,
              fontFamily: 'Inter_600SemiBold',
              color: colors.accent,
              textAlign: 'center',
              marginBottom: 24
            }}>
              {winner.display_name} wins with {winner.score} points!
            </Text>
          </GlassPanel>

          {/* Final Leaderboard */}
          <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
            <Text style={{
              fontSize: 18,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 16,
              textAlign: 'center',
              ...createTextShadow()
            }}>
              🏆 Final Scores
            </Text>
            {finalScores.map((player, index) => (
              <View key={player.user_id} style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
                padding: 12,
                backgroundColor: index === 0 ? 'rgba(255, 215, 0, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: index === 0 ? '#FFD700' : 'rgba(255, 255, 255, 0.2)'
              }}>
                <Text style={{
                  fontSize: 18,
                  fontFamily: 'Inter_700Bold',
                  color: colors.textSecondary,
                  marginRight: 12,
                  minWidth: 24
                }}>
                  {index + 1}.
                </Text>
                <View style={{
                  width: 32,
                  height: 32,
                  backgroundColor: player.avatar_color,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                  borderWidth: 1,
                  borderColor: 'white'
                }}>
                  {player.avatar_emoji ? (
                    <Text style={{ fontSize: 16 }}>{player.avatar_emoji}</Text>
                  ) : (
                    <Text style={{
                      fontSize: 14,
                      fontFamily: 'Inter_700Bold',
                      color: 'white'
                    }}>
                      {player.display_name[0]?.toUpperCase()}
                    </Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontFamily: 'Inter_600SemiBold',
                    color: colors.textPrimary
                  }}>
                    {player.display_name}
                  </Text>
                  <Text style={{
                    fontSize: 12,
                    fontFamily: 'Inter_400Regular',
                    color: colors.textSecondary
                  }}>
                    {player.wordsSubmitted.length} words
                  </Text>
                </View>
                <Text style={{
                  fontSize: 20,
                  fontFamily: 'Inter_700Bold',
                  color: index === 0 ? '#FFD700' : colors.accent
                }}>
                  {player.score}
                </Text>
              </View>
            ))}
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
      </KeyboardAvoidingAnimatedView>
    );
  }

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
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
            🔗 Word Chain
          </Text>
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_400Regular',
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 20
          }}>
            Round {gameData.round} of {gameData.totalRounds}
          </Text>
        </GlassPanel>

        {/* Current Word & Timer */}
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.25}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={{
                fontSize: 14,
                fontFamily: 'Inter_600SemiBold',
                color: colors.textSecondary,
                marginBottom: 4
              }}>
                Current Word
              </Text>
              <Text style={{
                fontSize: 24,
                fontFamily: 'Inter_700Bold',
                color: colors.textPrimary,
                ...createTextShadow()
              }}>
                {gameData.currentWord}
              </Text>
            </View>
            
            <View style={{ alignItems: 'center' }}>
              <View style={{
                backgroundColor: timeLeft <= 10 ? colors.error : colors.accent,
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
                flexDirection: 'row',
                alignItems: 'center',
                ...createGlowStyle(timeLeft <= 10 ? colors.error : colors.accent, 4)
              }}>
                <Clock size={16} color="white" />
                <Text style={{
                  fontSize: 16,
                  fontFamily: 'Inter_700Bold',
                  color: 'white',
                  marginLeft: 4
                }}>
                  {timeLeft}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)'
          }}>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_600SemiBold',
              color: colors.accent,
              textAlign: 'center'
            }}>
              Next word must start with: {getRequiredStartLetter()}
            </Text>
          </View>
        </GlassPanel>

        {/* Current Turn */}
        <GlassPanel style={{ marginBottom: 20, alignItems: 'center' }} opacity={0.2}>
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_600SemiBold',
            color: colors.textSecondary,
            marginBottom: 8
          }}>
            Current Turn
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
              width: 32,
              height: 32,
              backgroundColor: currentPlayer.avatar_color,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
              borderWidth: 2,
              borderColor: isMyTurn ? colors.accent : 'white',
              ...createGlowStyle(isMyTurn ? colors.accent : 'transparent', 4)
            }}>
              {currentPlayer.avatar_emoji ? (
                <Text style={{ fontSize: 16 }}>{currentPlayer.avatar_emoji}</Text>
              ) : (
                <Text style={{
                  fontSize: 14,
                  fontFamily: 'Inter_700Bold',
                  color: 'white'
                }}>
                  {currentPlayer.display_name[0]?.toUpperCase()}
                </Text>
              )}
            </View>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_700Bold',
              color: isMyTurn ? colors.accent : colors.textPrimary,
              ...createTextShadow()
            }}>
              {currentPlayer.display_name}
            </Text>
          </View>
        </GlassPanel>

        {/* Word Input */}
        {isMyTurn && (
          <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 12,
              ...createTextShadow()
            }}>
              Your Turn!
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{
                flex: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.3)',
                paddingHorizontal: 16,
                paddingVertical: 12,
                marginRight: 12
              }}>
                <TextInput
                  style={{
                    fontSize: 16,
                    fontFamily: 'Inter_600SemiBold',
                    color: 'white',
                    padding: 0
                  }}
                  value={currentWord}
                  onChangeText={setCurrentWord}
                  placeholder={`Word starting with ${getRequiredStartLetter()}...`}
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  autoCorrect={false}
                  autoCapitalize="none"
                  onSubmitEditing={() => handleSubmitWord()}
                />
              </View>
              
              <TouchableOpacity
                style={{
                  backgroundColor: currentWord.trim() ? colors.accent : 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: currentWord.trim() ? colors.accent : 'rgba(255, 255, 255, 0.2)',
                  ...createGlowStyle(currentWord.trim() ? colors.accent : 'transparent', 4)
                }}
                onPress={() => handleSubmitWord()}
                disabled={!currentWord.trim() || loading}
              >
                <Send size={20} color="white" />
              </TouchableOpacity>
            </View>
          </GlassPanel>
        )}

        {/* Scores */}
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <GlassPanel opacity={0.15}>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 16,
              textAlign: 'center',
              ...createTextShadow()
            }}>
              🏆 Scores
            </Text>
            {getPlayerScores().map((player, index) => (
              <View key={player.user_id} style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
                padding: 12,
                backgroundColor: player.user_id === user.user_id ? 
                  'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: player.user_id === user.user_id ?
                  colors.accent : 'rgba(255, 255, 255, 0.1)'
              }}>
                <Text style={{
                  fontSize: 16,
                  fontFamily: 'Inter_700Bold',
                  color: colors.textSecondary,
                  marginRight: 12,
                  minWidth: 20
                }}>
                  {index + 1}.
                </Text>
                <View style={{
                  width: 28,
                  height: 28,
                  backgroundColor: player.avatar_color,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                  borderWidth: 1,
                  borderColor: 'white'
                }}>
                  {player.avatar_emoji ? (
                    <Text style={{ fontSize: 14 }}>{player.avatar_emoji}</Text>
                  ) : (
                    <Text style={{
                      fontSize: 12,
                      fontFamily: 'Inter_700Bold',
                      color: 'white'
                    }}>
                      {player.display_name[0]?.toUpperCase()}
                    </Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 14,
                    fontFamily: 'Inter_600SemiBold',
                    color: colors.textPrimary
                  }}>
                    {player.display_name}
                  </Text>
                  <Text style={{
                    fontSize: 12,
                    fontFamily: 'Inter_400Regular',
                    color: colors.textTertiary
                  }}>
                    {player.wordsSubmitted.length} words
                  </Text>
                </View>
                <Text style={{
                  fontSize: 18,
                  fontFamily: 'Inter_700Bold',
                  color: colors.accent
                }}>
                  {player.score}
                </Text>
              </View>
            ))}
          </GlassPanel>
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}