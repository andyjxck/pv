import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Trophy, Medal, Crown, Flame, TrendingUp, Calendar, Clock } from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";
import { usePartyContext } from "@/utils/PartyContext";

const LeaderboardCard = ({ player, rank, currentUserId, type }) => {
  const { colors } = usePartyTheme();
  const isCurrentUser = player.user_id === currentUserId;
  
  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown size={20} color="#FFD700" />;
    if (rank === 2) return <Medal size={20} color="#C0C0C0" />;
    if (rank === 3) return <Medal size={20} color="#CD7F32" />;
    return null;
  };

  const getRankEmoji = (rank) => {
    if (rank === 1) return "👑";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <GlassPanel
      style={{
        marginBottom: 12,
        backgroundColor: isCurrentUser 
          ? "rgba(99, 102, 241, 0.2)" 
          : "rgba(255, 255, 255, 0.1)",
        borderColor: isCurrentUser ? colors.accent : colors.glassBorder,
        borderWidth: isCurrentUser ? 2 : 1,
      }}
      opacity={0.15}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {/* Rank */}
        <View
          style={{
            width: 40,
            alignItems: "center",
            marginRight: 12,
          }}
        >
          {rank <= 3 ? (
            getRankIcon(rank)
          ) : (
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.textSecondary,
              }}
            >
              {rank}
            </Text>
          )}
        </View>

        {/* Avatar */}
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: player.avatar_color || colors.accent,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Text style={{ fontSize: 24 }}>{player.avatar_emoji || "😊"}</Text>
        </View>

        {/* Player Info */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_700Bold",
              color: isCurrentUser ? colors.accent : colors.textPrimary,
              marginBottom: 4,
            }}
          >
            {player.display_name}
            {isCurrentUser && " (You)"}
          </Text>
          
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Trophy size={12} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginLeft: 4,
                marginRight: 12,
              }}
            >
              {player.wins} wins
            </Text>
            
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
              }}
            >
              {player.games_played} games • {player.win_rate}% win rate
            </Text>
          </View>
        </View>

        {/* Points */}
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.accent,
              ...createGlowStyle(colors.accent, 2),
            }}
          >
            {player.points}
          </Text>
          <Text
            style={{
              fontSize: 10,
              fontFamily: "Inter_600SemiBold",
              color: colors.textSecondary,
            }}
          >
            POINTS
          </Text>
        </View>
      </View>
    </GlassPanel>
  );
};

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const { user } = usePartyContext();
  
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [selectedType, setSelectedType] = useState('all-time');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const leaderboardTypes = [
    { key: 'all-time', label: 'All Time', icon: Crown },
    { key: 'monthly', label: 'This Month', icon: Calendar },
    { key: 'weekly', label: 'This Week', icon: TrendingUp },
    { key: 'daily', label: 'Today', icon: Clock },
  ];

  const fetchLeaderboard = async (type = selectedType, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch(`/api/leaderboard?type=${type}&limit=50`);
      const data = await response.json();
      
      if (data.success) {
        setLeaderboardData(data.leaderboard);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLeaderboard();
    }
  }, [selectedType, user]);

  const onRefresh = () => {
    fetchLeaderboard(selectedType, true);
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NightSkyBackground>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {/* Header */}
        <View style={{ alignItems: "center", marginBottom: 30 }}>
          <Text
            style={{
              fontSize: 32,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 8,
              ...createGlowStyle(colors.accent, 6),
            }}
          >
            🏆 Leaderboard
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Compete with friends and climb the ranks!
          </Text>
        </View>

        {/* Type Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 20 }}
          contentContainerStyle={{ paddingHorizontal: 10 }}
        >
          {leaderboardTypes.map((type) => {
            const IconComponent = type.icon;
            const isSelected = selectedType === type.key;
            
            return (
              <TouchableOpacity
                key={type.key}
                onPress={() => setSelectedType(type.key)}
                style={{
                  backgroundColor: isSelected
                    ? colors.accent
                    : "rgba(255, 255, 255, 0.1)",
                  borderRadius: 20,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  marginRight: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: isSelected ? colors.accent : colors.glassBorder,
                }}
              >
                <IconComponent 
                  size={16} 
                  color={isSelected ? "white" : colors.textSecondary} 
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_600SemiBold",
                    color: isSelected ? "white" : colors.textSecondary,
                    marginLeft: 6,
                  }}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Leaderboard List */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {loading ? (
            <View style={{ alignItems: "center", marginTop: 50 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                }}
              >
                Loading leaderboard...
              </Text>
            </View>
          ) : leaderboardData.length === 0 ? (
            <View style={{ alignItems: "center", marginTop: 50 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: "Inter_600SemiBold",
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginBottom: 10,
                }}
              >
                No data for this period
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_400Regular",
                  color: colors.textTertiary,
                  textAlign: "center",
                }}
              >
                Play some games to see rankings!
              </Text>
            </View>
          ) : (
            leaderboardData.map((player, index) => (
              <LeaderboardCard
                key={player.user_id}
                player={player}
                rank={index + 1}
                currentUserId={user?.user_id}
                type={selectedType}
              />
            ))
          )}
        </ScrollView>
      </View>
    </NightSkyBackground>
  );
}