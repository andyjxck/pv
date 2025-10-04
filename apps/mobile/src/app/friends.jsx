import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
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
  ArrowLeft,
  UserPlus,
  Users,
  Clock,
  CheckCircle,
  X,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "@/utils/partyTheme";
import { usePartyContext } from "@/utils/PartyContext";

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const { user } = usePartyContext();

  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [searchId, setSearchId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("friends");

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const fetchFriends = async () => {
    try {
      const response = await fetch(`/api/friends/list?userId=${user.user_id}`);
      const result = await response.json();

      if (result.success) {
        // Remove duplicates by user_id
        const uniqueFriends = (result.friends || []).filter(
          (friend, index, arr) =>
            arr.findIndex((f) => f.user_id === friend.user_id) === index,
        );
        const uniquePendingRequests = (result.pendingRequests || []).filter(
          (request, index, arr) =>
            arr.findIndex((r) => r.user_id === request.user_id) === index,
        );
        const uniqueSentRequests = (result.sentRequests || []).filter(
          (request, index, arr) =>
            arr.findIndex((r) => r.user_id === request.user_id) === index,
        );

        setFriends(uniqueFriends);
        setPendingRequests(uniquePendingRequests);
        setSentRequests(uniqueSentRequests);
      }
    } catch (error) {
      console.error("Error fetching friends:", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFriends();
    }
  }, [user]);

  if (!fontsLoaded) return null;

  if (!user) {
    router.replace("/auth");
    return null;
  }

  const handleSendFriendRequest = async () => {
    if (!searchId.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/friends/send-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromUserId: user.user_id,
          toUserId: parseInt(searchId),
        }),
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert("Success!", result.message);
        setSearchId("");
        fetchFriends();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert("Error", result.error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (error) {
      console.error("Error sending friend request:", error);
      Alert.alert("Error", "Failed to send friend request");
    }
    setIsLoading(false);
  };

  const handleRespondToRequest = async (friendUserId, action) => {
    try {
      const response = await fetch("/api/friends/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          friendUserId: friendUserId,
          action: action,
        }),
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert("Success!", result.message);
        fetchFriends();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert("Error", result.error);
      }
    } catch (error) {
      console.error("Error responding to friend request:", error);
      Alert.alert("Error", "Failed to respond to friend request");
    }
  };

  const renderFriend = (friend) => (
    <GlassPanel
      key={friend.user_id}
      style={{
        marginBottom: 16,
        padding: 20,
        flexDirection: "row",
        alignItems: "center",
      }}
      opacity={0.2}
      glow={true}
      glowColor={colors.accentTertiary}
    >
      <View
        style={{
          width: 50,
          height: 50,
          backgroundColor: friend.avatar_emoji
            ? "rgba(255, 255, 255, 0.1)"
            : friend.avatar_color,
          borderRadius: 25,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 16,
          borderWidth: 2,
          borderColor: "rgba(255, 255, 255, 0.3)",
          ...createGlowStyle(
            friend.avatar_color || colors.accentTertiary,
            8,
            0.3,
          ),
        }}
      >
        {friend.avatar_emoji ? (
          <Text style={{ fontSize: 24 }}>{friend.avatar_emoji}</Text>
        ) : (
          <Text
            style={{
              fontSize: 20,
              fontFamily: "Inter_700Bold",
              color: "white",
              ...createTextShadow(),
            }}
          >
            {friend.display_name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            marginBottom: 4,
            ...createTextShadow(),
          }}
        >
          {friend.display_name}
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
          }}
        >
          Level {friend.party_level} • {friend.total_wins} wins
        </Text>
      </View>

      <Text
        style={{
          fontSize: 12,
          fontFamily: "Inter_600SemiBold",
          color: colors.textTertiary,
        }}
      >
        ID: {friend.user_id}
      </Text>
    </GlassPanel>
  );

  const renderPendingRequest = (request) => (
    <GlassPanel
      key={request.user_id}
      style={{
        marginBottom: 16,
        flexDirection: "row",
        alignItems: "center",
      }}
      opacity={0.25}
      glow={true}
      glowColor={colors.warning}
    >
      <View
        style={{
          width: 50,
          height: 50,
          backgroundColor: request.avatar_emoji
            ? "rgba(255, 255, 255, 0.1)"
            : request.avatar_color,
          borderRadius: 25,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 16,
          borderWidth: 2,
          borderColor: colors.warning,
        }}
      >
        {request.avatar_emoji ? (
          <Text style={{ fontSize: 24 }}>{request.avatar_emoji}</Text>
        ) : (
          <Text
            style={{
              fontSize: 20,
              fontFamily: "Inter_700Bold",
              color: "white",
            }}
          >
            {request.display_name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            marginBottom: 2,
          }}
        >
          {request.display_name}
        </Text>
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
          }}
        >
          Wants to be friends • ID: {request.user_id}
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity
          onPress={() => handleRespondToRequest(request.user_id, "accept")}
          style={{
            backgroundColor: colors.success,
            borderRadius: 12,
            padding: 10,
            ...createGlowStyle(colors.success, 4, 0.3),
          }}
        >
          <CheckCircle size={18} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleRespondToRequest(request.user_id, "decline")}
          style={{
            backgroundColor: colors.error,
            borderRadius: 12,
            padding: 10,
            ...createGlowStyle(colors.error, 4, 0.3),
          }}
        >
          <X size={18} color="white" />
        </TouchableOpacity>
      </View>
    </GlassPanel>
  );

  const TabButton = ({ id, label, icon, isActive, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: isActive ? colors.accent : "rgba(255, 255, 255, 0.1)",
        borderRadius: 16,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: isActive ? colors.accent : "rgba(255, 255, 255, 0.2)",
        ...createGlowStyle(isActive ? colors.accent : "transparent", 4),
      }}
    >
      {icon}
      <Text
        style={{
          fontSize: 12,
          fontFamily: "Inter_600SemiBold",
          color: isActive ? "white" : colors.textSecondary,
          marginTop: 4,
          ...createTextShadow(),
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <NightSkyBackground>
      <StatusBar style="light" />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {/* Header */}
        <GlassPanel
          style={{
            marginHorizontal: 20,
            marginTop: 16,
            marginBottom: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
          opacity={0.2}
          glow={true}
          glowColor={colors.accent}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: 12,
              padding: 10,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.3)",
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
              ✨ Friends
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
              }}
            >
              {friends.length} friends
            </Text>
          </View>

          <View style={{ width: 40 }} />
        </GlassPanel>

        {/* Search Section */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <GlassPanel
            opacity={0.2}
            glow={true}
            glowColor={colors.accentSecondary}
          >
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                marginBottom: 16,
                ...createTextShadow(),
              }}
            >
              🔍 Add Friend
            </Text>

            <View
              style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
            >
              <View
                style={{
                  flex: 1,
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.3)",
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                }}
              >
                <TextInput
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: "white",
                  }}
                  value={searchId}
                  onChangeText={setSearchId}
                  placeholder="Enter user ID..."
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  keyboardType="numeric"
                />
              </View>

              <TouchableOpacity
                onPress={handleSendFriendRequest}
                disabled={isLoading || !searchId.trim()}
                style={{
                  backgroundColor:
                    isLoading || !searchId.trim()
                      ? "rgba(255, 255, 255, 0.1)"
                      : colors.accentSecondary,
                  borderWidth: 1,
                  borderColor:
                    isLoading || !searchId.trim()
                      ? "rgba(255, 255, 255, 0.2)"
                      : colors.accentSecondary,
                  borderRadius: 16,
                  padding: 12,
                  ...createGlowStyle(
                    isLoading || !searchId.trim()
                      ? "transparent"
                      : colors.accentSecondary,
                    6,
                  ),
                }}
              >
                <UserPlus
                  size={20}
                  color={
                    isLoading || !searchId.trim()
                      ? "rgba(255, 255, 255, 0.5)"
                      : "white"
                  }
                />
              </TouchableOpacity>
            </View>
          </GlassPanel>
        </View>

        {/* Tab Navigation */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TabButton
              id="friends"
              label={`Friends (${friends.length})`}
              icon={<Users size={20} color="rgba(255, 255, 255, 0.8)" />}
              isActive={activeTab === "friends"}
              onPress={() => setActiveTab("friends")}
            />
            <TabButton
              id="requests"
              label={`Requests (${pendingRequests.length})`}
              icon={<Clock size={20} color="rgba(255, 255, 255, 0.8)" />}
              isActive={activeTab === "requests"}
              onPress={() => setActiveTab("requests")}
            />
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={{ flex: 1, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        >
          {activeTab === "friends" && (
            <View>
              {friends.length === 0 ? (
                <GlassPanel
                  style={{ alignItems: "center", padding: 40 }}
                  opacity={0.15}
                >
                  <Text style={{ fontSize: 48, marginBottom: 16 }}>👥</Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontFamily: "Inter_700Bold",
                      color: colors.textPrimary,
                      textAlign: "center",
                      marginBottom: 8,
                    }}
                  >
                    No friends yet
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
                    Add friends by their user ID to start playing together!
                  </Text>
                </GlassPanel>
              ) : (
                friends.map((friend) => renderFriend(friend))
              )}
            </View>
          )}

          {activeTab === "requests" && (
            <View>
              {pendingRequests.length === 0 ? (
                <GlassPanel
                  style={{ alignItems: "center", padding: 40 }}
                  opacity={0.15}
                >
                  <Text style={{ fontSize: 48, marginBottom: 16 }}>⏰</Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontFamily: "Inter_700Bold",
                      color: colors.textPrimary,
                      textAlign: "center",
                      marginBottom: 8,
                    }}
                  >
                    No pending requests
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_400Regular",
                      color: colors.textSecondary,
                      textAlign: "center",
                    }}
                  >
                    Friend requests will appear here
                  </Text>
                </GlassPanel>
              ) : (
                pendingRequests.map((request) => renderPendingRequest(request))
              )}

              {sentRequests.length > 0 && (
                <View style={{ marginTop: 24 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_700Bold",
                      color: colors.textSecondary,
                      marginBottom: 12,
                      paddingHorizontal: 4,
                    }}
                  >
                    Sent Requests ({sentRequests.length})
                  </Text>
                  {sentRequests.map((request) => (
                    <GlassPanel
                      key={request.user_id}
                      style={{
                        marginBottom: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        opacity: 0.7,
                      }}
                      opacity={0.1}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: request.avatar_emoji
                            ? "rgba(255, 255, 255, 0.1)"
                            : request.avatar_color,
                          borderRadius: 20,
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 12,
                        }}
                      >
                        {request.avatar_emoji ? (
                          <Text style={{ fontSize: 20 }}>
                            {request.avatar_emoji}
                          </Text>
                        ) : (
                          <Text
                            style={{
                              fontSize: 16,
                              fontFamily: "Inter_700Bold",
                              color: "white",
                            }}
                          >
                            {request.display_name?.charAt(0)?.toUpperCase() ||
                              "?"}
                          </Text>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontFamily: "Inter_600SemiBold",
                            color: colors.textSecondary,
                          }}
                        >
                          {request.display_name}
                        </Text>
                        <Text
                          style={{
                            fontSize: 12,
                            fontFamily: "Inter_400Regular",
                            color: colors.textTertiary,
                          }}
                        >
                          Request pending...
                        </Text>
                      </View>
                    </GlassPanel>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </NightSkyBackground>
  );
}
