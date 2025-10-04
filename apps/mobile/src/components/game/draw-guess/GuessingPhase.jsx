import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { Clock, Send, CheckCircle, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import GlassPanel from "@/components/GlassPanel";
import DrawingCanvas from "./DrawingCanvas";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function GuessingPhase({
  roundData,
  user,
  members,
  timeLeft,
  onSubmitGuess,
  loading,
}) {
  const { colors } = usePartyTheme();
  const [guess, setGuess] = useState("");
  const guessInputRef = useRef(null);
  const flatListRef = useRef(null);

  const isDrawer = roundData.drawer_user_id === user.user_id;
  const drawer = members.find(m => m.user_id === roundData.drawer_user_id);
  const hasCorrectGuess = roundData.correct_guesses?.includes(user.user_id);
  
  // Get all guesses from all users
  const allGuesses = [];
  Object.keys(roundData.guesses || {}).forEach(userId => {
    const userGuesses = roundData.guesses[userId] || [];
    const member = members.find(m => m.user_id === parseInt(userId));
    userGuesses.forEach((guessData) => {
      allGuesses.push({
        ...guessData,
        user_id: parseInt(userId),
        display_name: member?.display_name || 'Unknown',
        avatar_color: member?.avatar_color || colors.textSecondary
      });
    });
  });
  
  // Sort by timestamp
  allGuesses.sort((a, b) => a.timestamp - b.timestamp);

  // Auto-scroll to bottom when new guesses arrive
  useEffect(() => {
    if (flatListRef.current && allGuesses.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [allGuesses.length]);

  const handleSubmitGuess = async () => {
    if (!guess.trim()) {
      Alert.alert("Error", "Please enter a guess");
      return;
    }

    try {
      const result = await onSubmitGuess(guess.trim());
      setGuess("");
      guessInputRef.current?.blur();
      
      if (result?.isCorrect) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error) {
      console.error('Error submitting guess:', error);
    }
  };

  const correctGuessCount = roundData.correct_guesses?.length || 0;
  const totalGuessers = members.length - 1; // Exclude drawer
  const progress = totalGuessers > 0 ? (correctGuessCount / totalGuessers) * 100 : 0;

  const renderGuess = ({ item }) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 8,
        paddingHorizontal: 12,
      }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          backgroundColor: item.avatar_color,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 8,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
          }}
        >
          {item.display_name?.charAt(0)?.toUpperCase()}
        </Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_600SemiBold",
            color: colors.textSecondary,
            marginBottom: 2,
          }}
        >
          {item.display_name}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: item.isCorrect ? "rgba(34, 197, 94, 0.2)" : "rgba(255, 255, 255, 0.1)",
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderWidth: item.isCorrect ? 1 : 0,
            borderColor: item.isCorrect ? colors.readyColor : "transparent",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textPrimary,
              flex: 1,
            }}
          >
            {item.guess}
          </Text>
          {item.isCorrect && (
            <CheckCircle size={16} color={colors.readyColor} />
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          🤔 What is it?
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 15,
          }}
        >
          {isDrawer 
            ? "Watch others guess your drawing!"
            : hasCorrectGuess
            ? "You got it right! Wait for others..."
            : "Type your guess for what's being drawn"
          }
        </Text>

        {timeLeft !== null && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 10,
            }}
          >
            <Clock size={16} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_600SemiBold",
                color: timeLeft <= 10 ? colors.error : colors.textSecondary,
                marginLeft: 8,
              }}
            >
              {timeLeft}s remaining
            </Text>
          </View>
        )}

        {/* Progress Bar */}
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            height: 4,
            borderRadius: 2,
            marginTop: 10,
          }}
        >
          <View
            style={{
              backgroundColor: colors.readyColor,
              height: 4,
              borderRadius: 2,
              width: `${progress}%`,
            }}
          />
        </View>
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: colors.textTertiary,
            textAlign: "center",
            marginTop: 4,
          }}
        >
          {correctGuessCount} / {totalGuessers} guessed correctly
        </Text>
      </GlassPanel>

      {/* Drawing Display */}
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <DrawingCanvas
          paths={roundData.drawing_data || []}
          onPathsChange={() => {}} // Read-only
          strokeColor="#000000"
          strokeWidth={4}
        />
      </View>

      {/* Guesses Feed */}
      <GlassPanel style={{ flex: 1, padding: 0, marginBottom: 16 }} opacity={0.15}>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
            paddingHorizontal: 12,
            paddingTop: 12,
            paddingBottom: 8,
          }}
        >
          Live Guesses
        </Text>
        
        {allGuesses.length > 0 ? (
          <FlatList
            ref={flatListRef}
            data={allGuesses}
            keyExtractor={(item, index) => `${item.user_id}-${index}`}
            renderItem={renderGuess}
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
          />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 20,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_400Regular",
                color: colors.textTertiary,
                textAlign: "center",
              }}
            >
              No guesses yet...
            </Text>
          </View>
        )}
      </GlassPanel>

      {/* Guess Input - Only for non-drawers who haven't guessed correctly */}
      {!isDrawer && !hasCorrectGuess && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <TextInput
            ref={guessInputRef}
            style={{
              flex: 1,
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderWidth: 1,
              borderColor: colors.glassBorder,
              borderRadius: 12,
              padding: 12,
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: colors.textPrimary,
            }}
            value={guess}
            onChangeText={setGuess}
            placeholder="What is it?"
            placeholderTextColor={colors.textTertiary}
            returnKeyType="send"
            onSubmitEditing={handleSubmitGuess}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            onPress={handleSubmitGuess}
            style={{
              backgroundColor: guess.trim() ? colors.primaryButton : colors.secondaryButton,
              borderRadius: 12,
              padding: 12,
              opacity: guess.trim() ? 1 : 0.6,
            }}
            disabled={loading || !guess.trim()}
          >
            <Send size={20} color={colors.primaryButtonText} />
          </TouchableOpacity>
        </View>
      )}

      {/* Status for drawer */}
      {isDrawer && (
        <GlassPanel opacity={0.15}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 6,
            }}
          >
            🎨 You're the Artist
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Watch as others try to guess "{roundData.prompt}"
          </Text>
        </GlassPanel>
      )}

      {/* Status for correct guessers */}
      {!isDrawer && hasCorrectGuess && (
        <GlassPanel 
          style={{ 
            borderColor: colors.readyColor, 
            borderWidth: 1 
          }} 
          opacity={0.2}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 6,
            }}
          >
            <CheckCircle size={20} color={colors.readyColor} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.readyColor,
                marginLeft: 8,
              }}
            >
              Correct!
            </Text>
          </View>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            You guessed correctly! Wait for others to finish.
          </Text>
        </GlassPanel>
      )}
    </View>
  );
}