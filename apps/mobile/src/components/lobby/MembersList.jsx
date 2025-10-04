import React from "react";
import { View, Text, FlatList } from "react-native";
import GlassPanel from "../GlassPanel";
import { usePartyTheme } from "../../utils/partyTheme";
import { MemberItem } from "./MemberItem";

export function MembersList({ members }) {
  const { colors } = usePartyTheme();
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
            marginBottom: 12,
          }}
        >
          Players ({members.length}/8)
        </Text>
      </View>

      <GlassPanel
        style={{ flex: 1, marginHorizontal: 20, padding: 0 }}
        opacity={0.15}
      >
        <FlatList
          data={members}
          keyExtractor={(item) => item.user_id.toString()}
          renderItem={({ item }) => <MemberItem member={item} />}
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
        />
      </GlassPanel>
    </View>
  );
}
