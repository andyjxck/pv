import React from "react";
import { View, Text, ScrollView } from "react-native";
import { Clock } from "lucide-react-native";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme } from "@/utils/partyTheme";

export default function DebatingPhase({ roundData, members, timeLeft }) {
  const { colors } = usePartyTheme();

  return (
    <View style={{ flex: 1 }}>
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 15,
          }}
        >
          🕵️ Time to Debate!
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          One of these answers is a lie. Discuss and figure out who's lying!
        </Text>

        {timeLeft !== null && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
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
              {timeLeft}s to debate
            </Text>
          </View>
        )}
      </GlassPanel>

      <ScrollView showsVerticalScrollIndicator={false}>
        {members.map((member) => {
          const memberAnswer = roundData.answers[member.user_id];
          if (!memberAnswer) return null;

          return (
            <GlassPanel
              key={member.user_id}
              style={{ marginBottom: 12 }}
              opacity={0.15}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: member.avatar_color,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontFamily: "Inter_700Bold",
                      color: colors.textPrimary,
                    }}
                  >
                    {member.display_name?.charAt(0)?.toUpperCase()}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textPrimary,
                    marginLeft: 8,
                  }}
                >
                  {member.display_name}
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
                {memberAnswer}
              </Text>
            </GlassPanel>
          );
        })}
      </ScrollView>
    </View>
  );
}
