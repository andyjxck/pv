import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme } from "@/utils/partyTheme";

export default function VotingPhase({
  roundData,
  user,
  members,
  onSubmitVote,
  selectedSuspect,
}) {
  const { colors } = usePartyTheme();
  const hasVoted = roundData.votes[user.user_id];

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
          🗳️ Vote for the Liar!
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
          }}
        >
          Who do you think was lying?
        </Text>
      </GlassPanel>

      {!hasVoted ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {members.map((member) => (
            <TouchableOpacity
              key={member.user_id}
              style={{
                backgroundColor:
                  selectedSuspect === member.user_id
                    ? "rgba(239, 68, 68, 0.2)"
                    : "rgba(255, 255, 255, 0.1)",
                borderWidth: 1,
                borderColor:
                  selectedSuspect === member.user_id
                    ? colors.error
                    : colors.glassBorder,
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={() => onSubmitVote(member.user_id)}
              activeOpacity={0.7}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  backgroundColor: member.avatar_color,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_700Bold",
                    color: colors.textPrimary,
                  }}
                >
                  {member.display_name?.charAt(0)?.toUpperCase()}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_600SemiBold",
                  color: colors.textPrimary,
                  flex: 1,
                }}
              >
                {member.display_name}
              </Text>
              {selectedSuspect === member.user_id && (
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.error,
                  }}
                >
                  VOTED
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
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
            ✓ Vote Submitted
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Waiting for other players to vote...
          </Text>
        </GlassPanel>
      )}
    </View>
  );
}
