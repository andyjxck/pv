import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import * as Haptics from "expo-haptics";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import {
  usePartyTheme,
  createTextShadow,
  createGlowStyle,
} from "@/utils/partyTheme";
import { usePartyContext } from "@/utils/PartyContext";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();
  const { loginUser, registerUser, isLoading, user } = usePartyContext();

  // If user is already logged in, redirect to home
  useEffect(() => {
    if (user) {
      router.replace("/home");
    }
  }, [user]);

  const [nextUserId, setNextUserId] = useState(null);
  const [isLogin, setIsLogin] = useState(false);
  const [userId, setUserId] = useState("");
  const [pin, setPin] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  const glowAnim = React.useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // Fetch next available user ID
  useEffect(() => {
    const fetchNextUserId = async () => {
      try {
        const response = await fetch("/api/auth/next-user-id");
        const result = await response.json();
        if (result.success) {
          setNextUserId(result.nextUserId);
        }
      } catch (error) {
        console.error("Error fetching next user ID:", error);
        setNextUserId(1); // Fallback
      }
    };

    if (!isLogin) {
      fetchNextUserId();
    }
  }, [isLogin]);

  // User ID glow animation
  useEffect(() => {
    const startGlow = () => {
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ]).start(() => startGlow());
    };

    startGlow();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  const handleAuth = async () => {
    setError("");

    if (!pin || pin.length !== 4) {
      setError("PIN must be exactly 4 digits");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (isLogin && !userId) {
      setError("Please enter your User ID");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (!isLogin && !displayName.trim()) {
      setError("Please enter a display name");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    let result;
    if (isLogin) {
      result = await loginUser(userId, pin);
    } else {
      result = await registerUser(nextUserId, pin, displayName.trim());
    }

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/home");
    } else {
      setError(result.error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const animatedGlow = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  return (
    <NightSkyBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={{
            flex: 1,
            paddingTop: insets.top + 40,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          {/* Logo/Title */}
          <View style={{ alignItems: "center", marginBottom: 40 }}>
            <Text
              style={{
                fontSize: 36,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                textAlign: "center",
                marginBottom: 10,
                ...createTextShadow(),
              }}
            >
              Party Hub
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_400Regular",
                color: colors.textSecondary,
                textAlign: "center",
                ...createTextShadow(),
              }}
            >
              Your Pocket Party
            </Text>
          </View>

          {/* Main Content */}
          <View style={{ flex: 1, justifyContent: "center" }}>
            <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
              {!isLogin && nextUserId && (
                <View style={{ alignItems: "center", marginBottom: 30 }}>
                  <Text
                    style={{
                      fontSize: 18,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.textSecondary,
                      textAlign: "center",
                      marginBottom: 15,
                    }}
                  >
                    Your User ID is
                  </Text>
                  <Animated.Text
                    style={{
                      fontSize: 48,
                      fontFamily: "Inter_700Bold",
                      color: colors.accent,
                      textAlign: "center",
                      ...createTextShadow(),
                      shadowRadius: animatedGlow,
                    }}
                  >
                    {nextUserId}
                  </Animated.Text>
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_400Regular",
                      color: colors.textTertiary,
                      textAlign: "center",
                      marginTop: 10,
                    }}
                  >
                    Remember this number!
                  </Text>
                </View>
              )}

              {isLogin && (
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.textPrimary,
                      marginBottom: 8,
                    }}
                  >
                    User ID
                  </Text>
                  <TextInput
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.15)",
                      borderWidth: 1,
                      borderColor: colors.glassBorder,
                      borderRadius: 12,
                      padding: 16,
                      fontSize: 18,
                      fontFamily: "Inter_600SemiBold",
                      color: colors.textPrimary,
                      textAlign: "center",
                    }}
                    value={userId}
                    onChangeText={setUserId}
                    placeholder="Enter your User ID"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="numeric"
                    returnKeyType="next"
                  />
                </View>
              )}

              {!isLogin && (
                <View style={{ marginBottom: 20 }}>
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
                      backgroundColor: "rgba(255, 255, 255, 0.15)",
                      borderWidth: 1,
                      borderColor: colors.glassBorder,
                      borderRadius: 12,
                      padding: 16,
                      fontSize: 18,
                      fontFamily: "Inter_400Regular",
                      color: colors.textPrimary,
                    }}
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="What should we call you?"
                    placeholderTextColor={colors.textTertiary}
                    maxLength={20}
                    returnKeyType="next"
                  />
                </View>
              )}

              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textPrimary,
                    marginBottom: 8,
                  }}
                >
                  4-Digit PIN
                </Text>
                <TextInput
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.15)",
                    borderWidth: 1,
                    borderColor: colors.glassBorder,
                    borderRadius: 12,
                    padding: 16,
                    fontSize: 24,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.textPrimary,
                    textAlign: "center",
                    letterSpacing: 8,
                  }}
                  value={pin}
                  onChangeText={setPin}
                  placeholder="••••"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={handleAuth}
                />
              </View>

              {error ? (
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: colors.error,
                    textAlign: "center",
                    marginBottom: 20,
                  }}
                >
                  {error}
                </Text>
              ) : null}

              <TouchableOpacity
                style={{
                  backgroundColor: colors.primaryButton,
                  borderRadius: 12,
                  padding: 16,
                  alignItems: "center",
                  marginBottom: 20,
                  ...createGlowStyle(colors.accent),
                }}
                onPress={handleAuth}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontFamily: "Inter_600SemiBold",
                    color: colors.primaryButtonText,
                  }}
                >
                  {isLoading
                    ? "Please wait..."
                    : isLogin
                      ? "Login"
                      : "Create Account"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  alignItems: "center",
                  padding: 10,
                }}
                onPress={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setUserId("");
                  setPin("");
                  setDisplayName("");
                  Haptics.selectionAsync();
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_400Regular",
                    color: colors.textSecondary,
                    textDecorationLine: "underline",
                  }}
                >
                  {isLogin
                    ? "New user? Create account"
                    : "Already have an account? Login"}
                </Text>
              </TouchableOpacity>
            </GlassPanel>
          </View>
        </View>
      </KeyboardAvoidingView>
    </NightSkyBackground>
  );
}
