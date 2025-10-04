import React, { useRef, useEffect } from "react";
import { View, Text, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Loader2, Sparkles } from "lucide-react-native";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function GameLoading({
  message = "Loading game...",
  isFullScreen = true,
}) {
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();

  const spinValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Spinning animation
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
    );

    // Pulsing animation for sparkles
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );

    spinAnimation.start();
    pulseAnimation.start();

    return () => {
      spinAnimation.stop();
      pulseAnimation.stop();
    };
  }, [spinValue, pulseValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  if (!isFullScreen) {
    // Corner loading indicator
    return (
      <View
        style={{
          position: "absolute",
          top: insets.top + 20,
          right: 20,
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          borderRadius: 25,
          padding: 12,
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: colors.glassBorder,
          zIndex: 1000,
        }}
      >
        <Animated.View
          style={{
            transform: [{ rotate: spin }],
            marginRight: 8,
          }}
        >
          <Loader2 size={16} color={colors.accent} />
        </Animated.View>
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
          }}
        >
          Syncing...
        </Text>
      </View>
    );
  }

  // Full screen loading
  return (
    <NightSkyBackground>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <GlassPanel style={{ alignItems: "center" }} opacity={0.2}>
          <Animated.View
            style={{
              transform: [{ scale: pulseValue }],
              marginBottom: 20,
            }}
          >
            <Sparkles size={48} color={colors.accent} />
          </Animated.View>

          <Animated.View
            style={{
              transform: [{ rotate: spin }],
              marginBottom: 20,
            }}
          >
            <Loader2 size={32} color={colors.textPrimary} />
          </Animated.View>

          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 8,
              ...createGlowStyle(colors.accent, 4),
            }}
          >
            {message}
          </Text>

          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            Preparing an amazing experience...
          </Text>
        </GlassPanel>
      </View>
    </NightSkyBackground>
  );
}
