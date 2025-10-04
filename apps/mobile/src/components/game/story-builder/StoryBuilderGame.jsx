import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { Send, Clock, BookOpen, Users, Feather } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import GlassPanel from '@/components/GlassPanel';
import { usePartyTheme, createTextShadow, createGlowStyle } from '@/utils/partyTheme';
import KeyboardAvoidingAnimatedView from '@/components/KeyboardAvoidingAnimatedView';

export default function StoryBuilderGame({ 
  gameSession, 
  members, 
  user, 
  onSubmitSentence,
  onBackToLobby, 
  loading 
}) {
  const { colors } = usePartyTheme();
  const [currentSentence, setCurrentSentence] = useState('');
  const [timeLeft, setTimeLeft] = useState(45);

  const gameData = gameSession.round_data;
  const currentPlayer = gameData.players[gameData.currentPlayerId];
  const isMyTurn = gameData.currentPlayerId === user.user_id;
  const myPlayer = gameData.players[user.user_id];

  useEffect(() => {
    if (gameData.gameState === 'active' && gameData.roundStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameData.roundStartTime) / 1000);
        const remaining = Math.max(0, 45 - elapsed);
        setTimeLeft(remaining);
        
        if (remaining === 0 && isMyTurn) {
          // Time's up, skip turn with a default sentence
          handleSubmitSentence('...and then something unexpected happened.');
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameData.roundStartTime, gameData.gameState, isMyTurn]);

  const handleSubmitSentence = async (sentence = currentSentence) => {
    if (!isMyTurn || gameData.gameState !== 'active' || loading) return;

    if (!sentence.trim()) {
      Alert.alert('Error', 'Please enter a sentence');
      return;
    }

    try {
      const result = await onSubmitSentence(sentence.trim());
      if (result.success) {
        setCurrentSentence('');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error('Error submitting sentence:', error);
    }
  };

  const getLastSentence = () => {
    if (gameData.story && gameData.story.length > 0) {
      return gameData.story[gameData.story.length - 1];
    }
    return '';
  };

  const getCharacterCount = () => {
    return currentSentence.length;
  };

  const getCharacterColor = () => {
    const count = getCharacterCount();
    if (count > 200) return colors.error;
    if (count > 180) return '#F59E0B';
    return colors.textSecondary;
  };

  if (gameData.gameState === 'finished') {
    return (
      <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, justifyContent: 'center', minHeight: '100%' }}
          showsVerticalScrollIndicator={false}
        >
          <GlassPanel style={{ alignItems: 'center', marginBottom: 20 }} opacity={0.3}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📚</Text>
            <Text style={{
              fontSize: 24,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              textAlign: 'center',
              marginBottom: 8,
              ...createTextShadow()
            }}>
              Story Complete!
            </Text>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_400Regular',
              color: colors.textSecondary,
              textAlign: 'center',
              marginBottom: 24
            }}>
              Here's the amazing story you created together:
            </Text>
          </GlassPanel>

          {/* Final Story */}
          <GlassPanel style={{ marginBottom: 20 }} opacity={0.25}>
            <Text style={{
              fontSize: 18,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 16,
              textAlign: 'center',
              ...createTextShadow()
            }}>
              📖 Your Collaborative Story
            </Text>
            <ScrollView 
              style={{ maxHeight: 300 }}
              showsVerticalScrollIndicator={false}
            >
              <Text style={{
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                color: colors.textPrimary,
                lineHeight: 24,
                textAlign: 'justify'
              }}>
                {gameData.finalStory || gameData.story.join(' ')}
              </Text>
            </ScrollView>
          </GlassPanel>

          {/* Contributors */}
          <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 16,
              textAlign: 'center',
              ...createTextShadow()
            }}>
              ✍️ Story Contributors
            </Text>
            {Object.values(gameData.players).map((player) => (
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
                    {player.sentencesAdded} sentence{player.sentencesAdded !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Feather size={16} color={colors.accent} />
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
            📖 Story Builder
          </Text>
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_400Regular',
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 20
          }}>
            Round {gameData.round} of {gameData.maxRounds}
          </Text>
        </GlassPanel>

        {/* Timer & Current Player */}
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.25}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={{
                fontSize: 14,
                fontFamily: 'Inter_600SemiBold',
                color: colors.textSecondary,
                marginBottom: 4
              }}>
                Current Writer
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 28,
                  height: 28,
                  backgroundColor: currentPlayer.avatar_color,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 8,
                  borderWidth: 2,
                  borderColor: isMyTurn ? colors.accent : 'white',
                  ...createGlowStyle(isMyTurn ? colors.accent : 'transparent', 4)
                }}>
                  {currentPlayer.avatar_emoji ? (
                    <Text style={{ fontSize: 14 }}>{currentPlayer.avatar_emoji}</Text>
                  ) : (
                    <Text style={{
                      fontSize: 12,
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
        </GlassPanel>

        {/* Story So Far */}
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_700Bold',
            color: colors.textPrimary,
            marginBottom: 12,
            ...createTextShadow()
          }}>
            📜 Story So Far
          </Text>
          <ScrollView 
            style={{ maxHeight: 120 }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{
              fontSize: 14,
              fontFamily: 'Inter_400Regular',
              color: colors.textPrimary,
              lineHeight: 20,
              textAlign: 'justify'
            }}>
              {gameData.story.join(' ')}
            </Text>
          </ScrollView>
          
          {getLastSentence() && (
            <View style={{
              marginTop: 12,
              padding: 8,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 8,
              borderLeftWidth: 3,
              borderLeftColor: colors.accent
            }}>
              <Text style={{
                fontSize: 12,
                fontFamily: 'Inter_600SemiBold',
                color: colors.accent,
                marginBottom: 2
              }}>
                Last sentence:
              </Text>
              <Text style={{
                fontSize: 13,
                fontFamily: 'Inter_400Regular',
                color: colors.textSecondary,
                fontStyle: 'italic'
              }}>
                "{getLastSentence()}"
              </Text>
            </View>
          )}
        </GlassPanel>

        {/* Sentence Input */}
        {isMyTurn && (
          <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_700Bold',
              color: colors.textPrimary,
              marginBottom: 12,
              ...createTextShadow()
            }}>
              ✍️ Your Turn!
            </Text>
            <View style={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.3)',
              paddingHorizontal: 16,
              paddingVertical: 12,
              marginBottom: 8
            }}>
              <TextInput
                style={{
                  fontSize: 16,
                  fontFamily: 'Inter_400Regular',
                  color: 'white',
                  padding: 0,
                  minHeight: 60,
                  textAlignVertical: 'top'
                }}
                value={currentSentence}
                onChangeText={setCurrentSentence}
                placeholder="Continue the story with your sentence..."
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                multiline
                onSubmitEditing={() => handleSubmitSentence()}
              />
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{
                fontSize: 12,
                fontFamily: 'Inter_400Regular',
                color: getCharacterColor()
              }}>
                {getCharacterCount()}/200 characters
              </Text>
              
              <TouchableOpacity
                style={{
                  backgroundColor: currentSentence.trim() && getCharacterCount() <= 200 ? 
                    colors.accent : 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: currentSentence.trim() && getCharacterCount() <= 200 ? 
                    colors.accent : 'rgba(255, 255, 255, 0.2)',
                  ...createGlowStyle(
                    currentSentence.trim() && getCharacterCount() <= 200 ? colors.accent : 'transparent', 
                    4
                  )
                }}
                onPress={() => handleSubmitSentence()}
                disabled={!currentSentence.trim() || getCharacterCount() > 200 || loading}
              >
                <Send size={16} color="white" />
                <Text style={{
                  fontSize: 14,
                  fontFamily: 'Inter_600SemiBold',
                  color: 'white',
                  marginLeft: 6
                }}>
                  Submit
                </Text>
              </TouchableOpacity>
            </View>
          </GlassPanel>
        )}

        {/* Waiting Message */}
        {!isMyTurn && (
          <GlassPanel style={{ marginBottom: 20, alignItems: 'center' }} opacity={0.2}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>⏳</Text>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Inter_600SemiBold',
              color: colors.textSecondary,
              textAlign: 'center'
            }}>
              Waiting for {currentPlayer.display_name} to add to the story...
            </Text>
          </GlassPanel>
        )}

        {/* Progress */}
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
              👥 Player Progress
            </Text>
            {Object.values(gameData.players).map((player) => (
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
                    {player.sentencesAdded} contribution{player.sentencesAdded !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Text style={{
                  fontSize: 18,
                  fontFamily: 'Inter_700Bold',
                  color: colors.accent
                }}>
                  {player.sentencesAdded}
                </Text>
              </View>
            ))}
          </GlassPanel>
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}