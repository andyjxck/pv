import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Plus, Minus, Bot, Users } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import GlassPanel from '@/components/GlassPanel';
import { usePartyTheme, createTextShadow, createGlowStyle } from '@/utils/partyTheme';

export default function BotManager({ 
  party, 
  user, 
  isHost, 
  onAddBot, 
  onRemoveBot, 
  loading 
}) {
  const { colors } = usePartyTheme();
  const [addingBot, setAddingBot] = useState(false);

  const realPlayers = party?.members?.filter(m => !m.is_bot) || [];
  const botPlayers = party?.members?.filter(m => m.is_bot) || [];
  const totalPlayers = party?.members?.length || 0;
  const maxBots = Math.max(0, 7 - realPlayers.length);
  const canAddMoreBots = botPlayers.length < maxBots;

  const handleAddBot = async () => {
    if (!canAddMoreBots || loading || addingBot) return;
    
    setAddingBot(true);
    try {
      const result = await onAddBot();
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert('Error', result.error || 'Failed to add bot');
      }
    } catch (error) {
      console.error('Error adding bot:', error);
      Alert.alert('Error', 'Failed to add bot');
    } finally {
      setAddingBot(false);
    }
  };

  const handleRemoveBot = async (botId) => {
    if (loading) return;
    
    try {
      const result = await onRemoveBot(botId);
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert('Error', result.error || 'Failed to remove bot');
      }
    } catch (error) {
      console.error('Error removing bot:', error);
      Alert.alert('Error', 'Failed to remove bot');
    }
  };

  if (!isHost) {
    return null; // Only host can manage bots
  }

  return (
    <GlassPanel style={{ marginBottom: 16 }} opacity={0.2}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Bot size={20} color={colors.accent} />
          <Text style={{
            fontSize: 16,
            fontFamily: 'Inter_700Bold',
            color: colors.textPrimary,
            marginLeft: 8,
            ...createTextShadow()
          }}>
            AI Players
          </Text>
        </View>
        
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Users size={16} color={colors.textSecondary} />
          <Text style={{
            fontSize: 14,
            fontFamily: 'Inter_600SemiBold',
            color: colors.textSecondary,
            marginLeft: 4
          }}>
            {totalPlayers}/7
          </Text>
        </View>
      </View>

      <Text style={{
        fontSize: 13,
        fontFamily: 'Inter_400Regular',
        color: colors.textSecondary,
        marginBottom: 16,
        lineHeight: 18
      }}>
        Add AI players to fill up your party! They'll actively play games with you.
      </Text>

      {/* Bot List */}
      {botPlayers.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          {botPlayers.map((bot) => (
            <View key={bot.user_id} style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 12,
              padding: 12,
              marginBottom: 8
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={{
                  width: 32,
                  height: 32,
                  backgroundColor: bot.avatar_color,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                  borderWidth: 2,
                  borderColor: 'white'
                }}>
                  <Text style={{ fontSize: 16 }}>{bot.avatar_emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 14,
                    fontFamily: 'Inter_600SemiBold',
                    color: colors.textPrimary
                  }}>
                    {bot.display_name}
                  </Text>
                  <Text style={{
                    fontSize: 12,
                    fontFamily: 'Inter_400Regular',
                    color: colors.accent
                  }}>
                    AI Player
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.2)',
                  borderRadius: 8,
                  padding: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(239, 68, 68, 0.3)'
                }}
                onPress={() => handleRemoveBot(bot.user_id)}
                disabled={loading}
              >
                <Minus size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Add Bot Button */}
      <TouchableOpacity
        style={{
          backgroundColor: canAddMoreBots ? colors.accent : 'rgba(255, 255, 255, 0.1)',
          borderRadius: 12,
          paddingVertical: 12,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: canAddMoreBots ? colors.accent : 'rgba(255, 255, 255, 0.2)',
          opacity: canAddMoreBots ? 1 : 0.6,
          ...createGlowStyle(canAddMoreBots ? colors.accent : 'transparent', 4)
        }}
        onPress={handleAddBot}
        disabled={!canAddMoreBots || loading || addingBot}
      >
        <Plus size={16} color="white" />
        <Text style={{
          fontSize: 14,
          fontFamily: 'Inter_600SemiBold',
          color: 'white',
          marginLeft: 6
        }}>
          {addingBot ? 'Adding...' : 
           canAddMoreBots ? 'Add AI Player' : 
           `Room Full (${maxBots} max bots)`}
        </Text>
      </TouchableOpacity>

      {maxBots > 0 && botPlayers.length < maxBots && (
        <Text style={{
          fontSize: 12,
          fontFamily: 'Inter_400Regular',
          color: colors.textTertiary,
          textAlign: 'center',
          marginTop: 8
        }}>
          You can add {maxBots - botPlayers.length} more AI player{maxBots - botPlayers.length !== 1 ? 's' : ''}
        </Text>
      )}
    </GlassPanel>
  );
}