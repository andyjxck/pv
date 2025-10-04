import React from "react";
import { View, Text } from "react-native";
import { usePartyTheme } from "../../utils/partyTheme";

export function ChatItem({ message }) {
  const { colors } = usePartyTheme();
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "flex-start",
      }}
    >
      <View
        style={{
          width: 30,
          height: 30,
          backgroundColor: message.avatar_emoji
            ? "rgba(255, 255, 255, 0.1)"
            : message.avatar_color || colors.textSecondary,
          borderRadius: 15,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 10,
        }}
      >
        {message.avatar_emoji ? (
          <Text style={{ fontSize: 16 }}>{message.avatar_emoji}</Text>
        ) : (
          <Text
            style={{
              fontSize: 12,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
            }}
          >
            {message.display_name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        )}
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
          {message.display_name}
        </Text>
        <Text
          style={{
            fontSize: message.message_type === "emoji" ? 24 : 16,
            fontFamily: "Inter_400Regular",
            color: colors.textPrimary,
          }}
        >
          {message.message}
        </Text>
      </View>
    </View>
  );
}
