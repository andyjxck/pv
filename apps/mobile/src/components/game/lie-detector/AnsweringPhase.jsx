import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Clock, Users, Eye } from "lucide-react-native";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function AnsweringPhase({
  roundData,
  user,
  members,
  timeLeft,
  onSubmitAnswer,
  loading,
}) {
  const { colors } = usePartyTheme();
  const [answer, setAnswer] = useState("");

  const hasAnswered = roundData.answers[user.user_id];
  const isLiar = roundData.liar_user_id === user.user_id;

  const handleSubmit = () => {
    onSubmitAnswer(answer);
  };

  return (
    <View style={{ flex: 1 }}>
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          Question:
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            lineHeight: 24,
          }}
        >
          {roundData.question}
        </Text>
      </GlassPanel>

      {isLiar && (
        <GlassPanel
          style={{
            marginBottom: 20,
            borderColor: colors.error,
            borderWidth: 2,
          }}
          opacity={0.15}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Eye size={20} color={colors.error} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.error,
                marginLeft: 8,
              }}
            >
              You are the LIAR!
            </Text>
          </View>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              lineHeight: 20,
            }}
          >
            Your job is to lie convincingly. Make up a fake answer that sounds
            believable!
          </Text>
        </GlassPanel>
      )}

      {timeLeft !== null && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 20,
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

      {!hasAnswered ? (
        <View>
          <TextInput
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderWidth: 1,
              borderColor: colors.glassBorder,
              borderRadius: 16,
              padding: 16,
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: colors.textPrimary,
              minHeight: 100,
              textAlignVertical: "top",
              marginBottom: 20,
            }}
            value={answer}
            onChangeText={setAnswer}
            placeholder={
              isLiar
                ? "Write a convincing lie..."
                : "Write your honest answer..."
            }
            placeholderTextColor={colors.textTertiary}
            multiline
            returnKeyType="done"
          />

          <TouchableOpacity
            style={{
              backgroundColor: colors.primaryButton,
              borderRadius: 16,
              padding: 20,
              alignItems: "center",
              ...createGlowStyle(colors.accent, 6),
            }}
            onPress={handleSubmit}
            disabled={loading || !answer.trim()}
            activeOpacity={0.8}
          >
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_700Bold",
                color: colors.primaryButtonText,
              }}
            >
              {loading ? "Submitting..." : "Submit Answer"}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <GlassPanel opacity={0.15}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            ✓ Answer Submitted
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Waiting for other players...
          </Text>
        </GlassPanel>
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 20,
        }}
      >
        <Users size={16} color={colors.textSecondary} />
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            marginLeft: 8,
          }}
        >
          {Object.keys(roundData.answers).length} / {members.length}{" "}
          answered
        </Text>
      </View>
    </View>
  );
}
