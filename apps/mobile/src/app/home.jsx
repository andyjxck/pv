import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  Users,
  Plus,
  LogOut,
  Trophy,
  UserPlus,
  User,
  Settings,
  X,
  Flame,
  Target,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "@/utils/partyTheme";
import { usePartyContext } from "@/utils/PartyContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const { user, logoutUser, createParty, joinParty, isLoading, refreshUser } =
    usePartyContext();

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [dailyLoginData, setDailyLoginData] = useState(null);

  // Profile editing states
  const [editingName, setEditingName] = useState("");
  const [selectedAvatarEmoji, setSelectedAvatarEmoji] = useState("");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Emoji avatars instead of colors
  const avatarEmojis = [
    "😊",
    "😎",
    "🤓",
    "🥳",
    "😴",
    "🤠",
    "🥸",
    "😈",
    "👻",
    "🤖",
    "👽",
    "🦄",
    "🐶",
    "🐱",
    "🐸",
    "🦊",
  ];

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  if (!user) {
    router.replace("/auth");
    return null;
  }

  const handleCreateParty = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const result = await createParty();

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push(`/lobby/${result.party.party_id}`);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", result.error);
    }
  };

  const handleJoinParty = async () => {
    if (!joinCode || joinCode.length !== 4) {
      setJoinError("Enter a 4-character join code");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setJoinError("");

    const result = await joinParty(joinCode.toUpperCase());

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowJoinModal(false);
      setJoinCode("");
      router.push(`/lobby/${result.party.party_id}`);
    } else {
      setJoinError(result.error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => {
          logoutUser();
          router.replace("/auth");
        },
      },
    ]);
  };

  const handleOpenProfile = () => {
    setEditingName(user.display_name);
    setSelectedAvatarEmoji(user.avatar_emoji || "😊");
    setShowProfileModal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleUpdateProfile = async () => {
    if (!editingName.trim() || editingName.length < 2) {
      Alert.alert("Error", "Name must be at least 2 characters");
      return;
    }

    setIsUpdatingProfile(true);
    try {
      const response = await fetch("/api/users/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          displayName: editingName.trim(),
          avatarEmoji: selectedAvatarEmoji,
        }),
      });

      const result = await response.json();

      if (result.success) {
        await refreshUser();
        setShowProfileModal(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Success", "Profile updated!");
      } else {
        Alert.alert("Error", result.error);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile");
    }
    setIsUpdatingProfile(false);
  };

  const handleCloseAllParties = async () => {
    Alert.alert(
      "Close All Parties",
      "This will remove you from all active parties. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Close All",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch("/api/parties/cleanup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user.user_id }),
              });

              const result = await response.json();
              if (result.success) {
                Alert.alert("Success", "All parties closed!");
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              } else {
                Alert.alert("Error", result.error);
              }
            } catch (error) {
              console.error("Error closing parties:", error);
              Alert.alert("Error", "Failed to close parties");
            }
          },
        },
      ],
    );
  };

  return (
    <NightSkyBackground>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 40,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 40,
          minHeight: "100%",
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 40,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 32,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                ...createTextShadow(),
              }}
            >
              Party Hub
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                ...createTextShadow(),
              }}
            >
              Your Pocket Party
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderWidth: 1,
              borderColor: colors.glassBorder,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <LogOut size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* User Info - Now Clickable */}
        <GlassPanel
          onPress={handleOpenProfile}
          style={{ marginBottom: 30 }}
          opacity={0.12}
          ultra={true}
          glow={true}
          glowColor={colors.accent}
        >
          <View style={{ alignItems: "center" }}>
            <TouchableOpacity
              onPress={handleOpenProfile}
              style={{
                width: 60,
                height: 60,
                backgroundColor: user.avatar_emoji
                  ? "rgba(255, 255, 255, 0.1)"
                  : user.avatar_color,
                borderRadius: 30,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 15,
                ...createGlowStyle(user.avatar_color || colors.accent, 12, 0.4),
                borderWidth: 2,
                borderColor: "rgba(255, 255, 255, 0.2)",
              }}
            >
              {user.avatar_emoji ? (
                <Text style={{ fontSize: 32 }}>{user.avatar_emoji}</Text>
              ) : (
                <Text
                  style={{
                    fontSize: 24,
                    fontFamily: "Inter_700Bold",
                    color: colors.textPrimary,
                  }}
                >
                  {user.display_name?.charAt(0)?.toUpperCase() || "?"}
                </Text>
              )}
            </TouchableOpacity>

            <Text
              style={{
                fontSize: 20,
                fontFamily: "Inter_600SemiBold",
                color: colors.textPrimary,
                marginBottom: 5,
              }}
            >
              {user.display_name}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                }}
              >
                ID: {user.user_id} • Level {user.party_level} •{" "}
                {user.total_wins} wins
              </Text>
            </View>

            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: colors.textTertiary,
                textAlign: "center",
                opacity: 0.8,
              }}
            >
              Tap to edit profile
            </Text>
          </View>
        </GlassPanel>

        {/* Main Actions */}
        <View style={{ marginBottom: 30 }}>
          <TouchableOpacity
            style={{
              backgroundColor: colors.primaryButton,
              borderWidth: 2,
              borderColor: "rgba(255, 255, 255, 0.3)",
              borderRadius: 24,
              padding: 28,
              alignItems: "center",
              marginBottom: 16,
              ...createGlowStyle(colors.accent, 15, 0.8),
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.4,
              shadowRadius: 16,
              elevation: 12,
            }}
            onPress={handleCreateParty}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Plus size={36} color={colors.primaryButtonText} />
            <Text
              style={{
                fontSize: 22,
                fontFamily: "Inter_700Bold",
                color: colors.primaryButtonText,
                marginTop: 10,
                ...createTextShadow("medium"),
              }}
            >
              Host a Party
            </Text>
            <Text
              style={{
                fontSize: 15,
                fontFamily: "Inter_400Regular",
                color: colors.primaryButtonText,
                opacity: 0.9,
                marginTop: 6,
                textAlign: "center",
              }}
            >
              Create a party and invite friends
            </Text>
          </TouchableOpacity>

          <GlassPanel
            onPress={() => setShowJoinModal(true)}
            style={{
              alignItems: "center",
              padding: 28,
            }}
            opacity={0.22}
            ultra={true}
            borderRadius={24}
            glow={true}
            glowColor={colors.accentSecondary}
          >
            <Users size={36} color={colors.textPrimary} />
            <Text
              style={{
                fontSize: 22,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                marginTop: 10,
                ...createTextShadow("medium"),
              }}
            >
              Join a Party
            </Text>
            <Text
              style={{
                fontSize: 15,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                marginTop: 6,
                textAlign: "center",
              }}
            >
              Enter a 4-character join code
            </Text>
          </GlassPanel>
        </View>

        {/* Quick Access - Enhanced Glassmorphism */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 20,
            gap: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/friends");
            }}
            style={{ flex: 1 }}
            activeOpacity={0.8}
          >
            <GlassPanel
              style={{
                alignItems: "center",
                padding: 20,
                borderWidth: 2,
                borderColor: colors.accentTertiary,
              }}
              opacity={0.25}
              ultra={true}
              glow={true}
              glowColor={colors.accentTertiary}
            >
              <UserPlus size={28} color={colors.accentTertiary} />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  marginTop: 10,
                  textAlign: "center",
                  ...createTextShadow("medium"),
                }}
              >
                Friends
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Add & Manage
              </Text>
            </GlassPanel>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/achievements");
            }}
            style={{ flex: 1 }}
            activeOpacity={0.8}
          >
            <GlassPanel
              style={{
                alignItems: "center",
                padding: 20,
                borderWidth: 2,
                borderColor: colors.warning,
              }}
              opacity={0.25}
              ultra={true}
              glow={true}
              glowColor={colors.warning}
            >
              <Trophy size={28} color={colors.warning} />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  marginTop: 10,
                  textAlign: "center",
                  ...createTextShadow("medium"),
                }}
              >
                Achievements
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                View Progress
              </Text>
            </GlassPanel>
          </TouchableOpacity>
        </View>

        {/* Stats & Competition Row */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 20,
            gap: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/leaderboard");
            }}
            style={{ flex: 1 }}
            activeOpacity={0.8}
          >
            <GlassPanel
              style={{
                alignItems: "center",
                padding: 20,
                borderWidth: 2,
                borderColor: "#FFD700",
              }}
              opacity={0.25}
              ultra={true}
              glow={true}
              glowColor="#FFD700"
            >
              <Target size={28} color="#FFD700" />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  marginTop: 10,
                  textAlign: "center",
                  ...createTextShadow("medium"),
                }}
              >
                Leaderboard
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "Inter_400Regular",
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Compete & Rank
              </Text>
            </GlassPanel>
          </TouchableOpacity>

          {dailyLoginData && (
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={0.8}>
              <GlassPanel
                style={{
                  alignItems: "center",
                  padding: 20,
                  borderWidth: 2,
                  borderColor: "#FF6B35",
                }}
                opacity={0.25}
                ultra={true}
                glow={true}
                glowColor="#FF6B35"
              >
                <Flame size={28} color="#FF6B35" />
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_700Bold",
                    color: colors.textPrimary,
                    marginTop: 10,
                    textAlign: "center",
                    ...createTextShadow("medium"),
                  }}
                >
                  {user.current_streak || 0} Day Streak
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: "Inter_400Regular",
                    color: colors.textSecondary,
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  Daily Login
                </Text>
              </GlassPanel>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Join Party Modal */}
      {showJoinModal && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
          }}
        >
          <GlassPanel style={{ width: "100%", maxWidth: 300 }} opacity={0.3}>
            <Text
              style={{
                fontSize: 20,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                textAlign: "center",
                marginBottom: 20,
              }}
            >
              Join Party
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
                marginBottom: 15,
              }}
            >
              Enter the 4-character join code
            </Text>

            <TextInput
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                borderWidth: 1,
                borderColor: colors.glassBorder,
                borderRadius: 12,
                padding: 16,
                fontSize: 24,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                textAlign: "center",
                letterSpacing: 8,
                marginBottom: 15,
              }}
              value={joinCode}
              onChangeText={(text) => setJoinCode(text.toUpperCase())}
              placeholder="ABCD"
              placeholderTextColor={colors.textTertiary}
              maxLength={4}
              autoCapitalize="characters"
              autoFocus={true}
              returnKeyType="done"
              onSubmitEditing={handleJoinParty}
            />

            {joinError ? (
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: "Inter_400Regular",
                  color: colors.error,
                  textAlign: "center",
                  marginBottom: 15,
                }}
              >
                {joinError}
              </Text>
            ) : null}

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  borderWidth: 1,
                  borderColor: colors.glassBorder,
                  borderRadius: 12,
                  padding: 16,
                  alignItems: "center",
                }}
                onPress={() => {
                  setShowJoinModal(false);
                  setJoinCode("");
                  setJoinError("");
                  Haptics.selectionAsync();
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textSecondary,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.primaryButton,
                  borderRadius: 12,
                  padding: 16,
                  alignItems: "center",
                  ...createGlowStyle(colors.accent, 6),
                }}
                onPress={handleJoinParty}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.primaryButtonText,
                  }}
                >
                  {isLoading ? "Joining..." : "Join"}
                </Text>
              </TouchableOpacity>
            </View>
          </GlassPanel>
        </View>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
          }}
        >
          <GlassPanel
            style={{ width: "100%", maxWidth: 350, maxHeight: "85%" }}
            opacity={0.15}
            ultra={true}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 25,
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  fontFamily: "Inter_700Bold",
                  color: colors.textPrimary,
                  ...createTextShadow(),
                }}
              >
                Edit Profile
              </Text>
              <TouchableOpacity
                onPress={() => setShowProfileModal(false)}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  padding: 8,
                }}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Avatar Preview */}
              <View style={{ alignItems: "center", marginBottom: 25 }}>
                <View
                  style={{
                    width: 80,
                    height: 80,
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    borderRadius: 40,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 3,
                    borderColor: "rgba(255, 255, 255, 0.2)",
                    ...createGlowStyle(colors.accent, 12, 0.3),
                  }}
                >
                  <Text style={{ fontSize: 48 }}>
                    {selectedAvatarEmoji || "😊"}
                  </Text>
                </View>
              </View>

              {/* Name Input */}
              <View style={{ marginBottom: 25 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textPrimary,
                    marginBottom: 8,
                  }}
                >
                  Display Name
                </Text>
                <TextInput
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    borderWidth: 1,
                    borderColor: colors.glassBorder,
                    borderRadius: 12,
                    padding: 16,
                    fontSize: 16,
                    fontFamily: "Inter_400Regular",
                    color: colors.textPrimary,
                  }}
                  value={editingName}
                  onChangeText={setEditingName}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.textTertiary}
                  maxLength={20}
                />
              </View>

              {/* Avatar Emojis */}
              <View style={{ marginBottom: 25 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textPrimary,
                    marginBottom: 12,
                  }}
                >
                  Profile Emoji
                </Text>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {avatarEmojis.map((emoji, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        setSelectedAvatarEmoji(emoji);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={{
                        width: 50,
                        height: 50,
                        backgroundColor:
                          selectedAvatarEmoji === emoji
                            ? "rgba(255, 255, 255, 0.2)"
                            : "rgba(255, 255, 255, 0.08)",
                        borderRadius: 25,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: selectedAvatarEmoji === emoji ? 2 : 1,
                        borderColor:
                          selectedAvatarEmoji === emoji
                            ? colors.accent
                            : "rgba(255, 255, 255, 0.15)",
                        ...(selectedAvatarEmoji === emoji &&
                          createGlowStyle(colors.accent, 6, 0.3)),
                      }}
                    >
                      <Text style={{ fontSize: 24 }}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Close All Parties Button */}
              <TouchableOpacity
                onPress={handleCloseAllParties}
                style={{
                  backgroundColor: "rgba(255, 120, 120, 0.15)",
                  borderWidth: 1,
                  borderColor: "rgba(255, 120, 120, 0.3)",
                  borderRadius: 12,
                  padding: 16,
                  alignItems: "center",
                  marginBottom: 25,
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_600SemiBold",
                    color: "rgba(255, 120, 120, 0.9)",
                  }}
                >
                  🚨 Close All Active Parties
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: "Inter_400Regular",
                    color: "rgba(255, 120, 120, 0.7)",
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  Use this if you're stuck in parties
                </Text>
              </TouchableOpacity>

              {/* Action Buttons */}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    borderWidth: 1,
                    borderColor: colors.glassBorder,
                    borderRadius: 12,
                    padding: 16,
                    alignItems: "center",
                  }}
                  onPress={() => {
                    setShowProfileModal(false);
                    Haptics.selectionAsync();
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.textSecondary,
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: colors.primaryButton,
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.2)",
                    borderRadius: 12,
                    padding: 16,
                    alignItems: "center",
                    ...createGlowStyle(colors.accent, 6, 0.3),
                  }}
                  onPress={handleUpdateProfile}
                  disabled={isUpdatingProfile}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.primaryButtonText,
                    }}
                  >
                    {isUpdatingProfile ? "Saving..." : "Save"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </GlassPanel>
        </View>
      )}
    </NightSkyBackground>
  );
}
