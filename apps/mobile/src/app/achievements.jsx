import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { ArrowLeft, Trophy, Target } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "@/utils/partyTheme";
import { usePartyContext } from "@/utils/PartyContext";

export default function AchievementsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const { user } = usePartyContext();

  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({ total: 0, earned: 0, percentage: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const fetchAchievements = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/achievements/list?userId=${user.user_id}`,
      );
      const result = await response.json();

      if (result.success) {
        setAchievements(result.achievements || []);
        setStats(result.stats || { total: 0, earned: 0, percentage: 0 });
      }
    } catch (error) {
      console.error("Error fetching achievements:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAchievements();
    }
  }, [user]);

  if (!fontsLoaded) return null;

  if (!user) {
    router.replace("/auth");
    return null;
  }

  const renderAchievement = (achievement) => {
    const isEarned = achievement.is_earned;
    const progress = achievement.progress || 0;
    const required = achievement.requirement_count || 1;
    const percentage = Math.min((progress / required) * 100, 100);

    return (
      <GlassPanel
        key={achievement.achievement_id}
        style={{
          marginBottom: 20,
          flexDirection: "row",
          alignItems: "center",
          opacity: isEarned ? 1 : 0.7,
        }}
        opacity={isEarned ? 0.25 : 0.15}
        glow={isEarned}
        glowColor={isEarned ? colors.warning : colors.accent}
      >
        {/* Achievement Badge */}
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: isEarned
              ? colors.warning
              : "rgba(255, 255, 255, 0.1)",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 16,
            borderWidth: 2,
            borderColor: isEarned ? colors.warning : "rgba(255, 255, 255, 0.3)",
            ...createGlowStyle(
              isEarned ? colors.warning : colors.accent,
              8,
              0.3,
            ),
          }}
        >
          <Text
            style={{
              fontSize: 24,
              ...createTextShadow(),
            }}
          >
            {achievement.badge_emoji || "🏆"}
          </Text>

          {isEarned && (
            <View
              style={{
                position: "absolute",
                top: -5,
                right: -5,
                backgroundColor: colors.success,
                borderRadius: 10,
                width: 20,
                height: 20,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: "white",
              }}
            >
              <Text style={{ fontSize: 10, color: "white" }}>✓</Text>
            </View>
          )}
        </View>

        {/* Achievement Details */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              marginBottom: 4,
              ...createTextShadow(),
            }}
          >
            {achievement.name}
          </Text>

          <Text
            style={{
              fontSize: 13,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              marginBottom: 8,
              lineHeight: 18,
            }}
          >
            {achievement.description}
          </Text>

          {/* Progress */}
          {!isEarned && (
            <View>
              <Text
                style={{
                  fontSize: 11,
                  fontFamily: "Inter_600SemiBold",
                  color: colors.textTertiary,
                  marginBottom: 4,
                }}
              >
                Progress: {progress} / {required}
              </Text>
              <View
                style={{
                  height: 6,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  borderRadius: 3,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${percentage}%`,
                    backgroundColor: colors.accentSecondary,
                    borderRadius: 3,
                    ...createGlowStyle(colors.accentSecondary, 2, 0.5),
                  }}
                />
              </View>
            </View>
          )}

          {isEarned && achievement.earned_at && (
            <Text
              style={{
                fontSize: 11,
                fontFamily: "Inter_600SemiBold",
                color: colors.warning,
              }}
            >
              ✨ Earned {new Date(achievement.earned_at).toLocaleDateString()}
            </Text>
          )}
        </View>
      </GlassPanel>
    );
  };

  return (
    <NightSkyBackground>
      <StatusBar style="light" />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {/* Header */}
        <GlassPanel
          style={{
            marginHorizontal: 20,
            marginTop: 16,
            marginBottom: 24,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
          opacity={0.3}
          glow={true}
          glowColor={colors.accent}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.25)",
              borderRadius: 16,
              padding: 12,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.4)",
            }}
          >
            <ArrowLeft size={20} color="white" />
          </TouchableOpacity>

          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                ...createTextShadow(),
              }}
            >
              🏆 Achievements
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginTop: 4,
              }}
            >
              {stats.earned} / {stats.total} unlocked
            </Text>
          </View>

          <View style={{ width: 44 }} />
        </GlassPanel>

        {/* Stats Overview */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <GlassPanel
            opacity={0.25}
            glow={true}
            glowColor={colors.accentSecondary}
          >
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <Text
                style={{
                  fontSize: 42,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  ...createTextShadow(),
                }}
              >
                {stats.percentage || 0}%
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                  color: colors.textSecondary,
                  marginTop: -8,
                }}
              >
                Complete
              </Text>
            </View>

            <View
              style={{
                height: 8,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 4,
                overflow: "hidden",
                marginBottom: 16,
              }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${stats.percentage || 0}%`,
                  backgroundColor: colors.accentSecondary,
                  borderRadius: 4,
                  ...createGlowStyle(colors.accentSecondary, 4, 0.6),
                }}
              />
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <View style={{ alignItems: "center", flex: 1 }}>
                <Trophy size={18} color={colors.warning} />
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_700Bold",
                    color: colors.textPrimary,
                    marginTop: 4,
                  }}
                >
                  {stats.earned || 0}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: "Inter_400Regular",
                    color: colors.textSecondary,
                  }}
                >
                  Earned
                </Text>
              </View>

              <View
                style={{
                  width: 1,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  marginHorizontal: 16,
                }}
              />

              <View style={{ alignItems: "center", flex: 1 }}>
                <Target size={18} color={colors.accentSecondary} />
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_700Bold",
                    color: colors.textPrimary,
                    marginTop: 4,
                  }}
                >
                  {(stats.total || 0) - (stats.earned || 0)}
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: "Inter_400Regular",
                    color: colors.textSecondary,
                  }}
                >
                  Remaining
                </Text>
              </View>
            </View>
          </GlassPanel>
        </View>

        {/* Achievements List */}
        <ScrollView
          style={{ flex: 1, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        >
          {isLoading ? (
            <GlassPanel
              style={{ alignItems: "center", padding: 40 }}
              opacity={0.15}
            >
              <Text style={{ fontSize: 48, marginBottom: 16 }}>✨</Text>
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  textAlign: "center",
                }}
              >
                Loading achievements...
              </Text>
            </GlassPanel>
          ) : achievements.length === 0 ? (
            <GlassPanel
              style={{ alignItems: "center", padding: 40 }}
              opacity={0.15}
            >
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🎯</Text>
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  textAlign: "center",
                  marginBottom: 8,
                }}
              >
                No achievements yet
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                Start playing games to unlock achievements!
              </Text>
            </GlassPanel>
          ) : (
            // Group achievements: earned first, then by progress
            achievements
              .sort((a, b) => {
                if (a.is_earned && !b.is_earned) return -1;
                if (!a.is_earned && b.is_earned) return 1;
                if (!a.is_earned && !b.is_earned) {
                  const aProgress =
                    (a.progress || 0) / (a.requirement_count || 1);
                  const bProgress =
                    (b.progress || 0) / (b.requirement_count || 1);
                  return bProgress - aProgress;
                }
                return 0;
              })
              .map((achievement) => renderAchievement(achievement))
          )}
        </ScrollView>
      </View>
    </NightSkyBackground>
  );
}
