import React from "react";
import { View, Text } from "react-native";
import { Crown, CheckCircle, Circle } from "lucide-react-native";
import { usePartyTheme, createGlowStyle } from "../../utils/partyTheme";

export function MemberItem({ member }) {
  const { colors } = usePartyTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          width: 45,
          height: 45,
          backgroundColor: member.avatar_emoji
            ? "rgba(255, 255, 255, 0.1)"
            : member.avatar_color,
          borderRadius: 22.5,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
          ...createGlowStyle(member.avatar_color || colors.accent, 6),
        }}
      >
        {member.is_host && (
          <View
            style={{
              position: "absolute",
              top: -2,
              right: -2,
              backgroundColor: colors.hostColor,
              borderRadius: 8,
              padding: 2,
            }}
          >
            <Crown size={12} color={colors.textPrimary} />
          </View>
        )}
        {member.avatar_emoji ? (
          <Text style={{ fontSize: 24 }}>{member.avatar_emoji}</Text>
        ) : (
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
            }}
          >
            {member.display_name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
            }}
          >
            {member.display_name}
          </Text>
          {member.is_host && (
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.hostColor,
                marginLeft: 8,
                backgroundColor: "rgba(255, 215, 0, 0.2)",
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 8,
              }}
            >
              HOST
            </Text>
          )}
        </View>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
          }}
        >
          Level {member.party_level} • ID: {member.user_id}
        </Text>
      </View>

      <View style={{ alignItems: "center" }}>
        {member.is_ready ? (
          <CheckCircle size={24} color={colors.readyColor} />
        ) : (
          <Circle size={24} color={colors.textTertiary} />
        )}
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: member.is_ready ? colors.readyColor : colors.textTertiary,
            marginTop: 2,
          }}
        >
          {member.is_ready ? "Ready" : "Not Ready"}
        </Text>
      </View>
    </View>
  );
}
