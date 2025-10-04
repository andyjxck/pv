import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { usePartyTheme, createTextShadow } from "../../utils/partyTheme";

export function LobbyHeader({ party, onLeaveParty }) {
  const { colors } = usePartyTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255, 255, 255, 0.1)",
      }}
    >
      <TouchableOpacity
        onPress={onLeaveParty}
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          borderRadius: 12,
          padding: 8,
        }}
      >
        <ArrowLeft size={20} color={colors.textPrimary} />
      </TouchableOpacity>

      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            ...createTextShadow(),
          }}
        >
          Party Lobby
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
          }}
        >
          {party?.members.length} player
          {party?.members.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <View style={{ width: 36 }} />
    </View>
  );
}
