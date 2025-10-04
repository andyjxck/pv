import { useEffect } from "react";
import { View, Text } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { usePartyContext } from "@/utils/PartyContext";
import NightSkyBackground from "@/components/NightSkyBackground";
import GlassPanel from "@/components/GlassPanel";
import { usePartyTheme, createTextShadow } from "@/utils/partyTheme";

export default function Index() {
  const { user, isCheckingAuth } = usePartyContext();
  const insets = useSafeAreaInsets();
  const { colors } = usePartyTheme();

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    // Only redirect after auth check is complete
    if (!isCheckingAuth) {
      if (user) {
        router.replace("/home");
      } else {
        router.replace("/auth");
      }
    }
  }, [user, isCheckingAuth]);

  // Show loading screen while checking auth or fonts
  if (isCheckingAuth || !fontsLoaded) {
    return (
      <NightSkyBackground>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          }}
        >
          <GlassPanel
            style={{
              alignItems: "center",
              padding: 40,
            }}
            opacity={0.2}
          >
            <Text
              style={{
                fontSize: 48,
                marginBottom: 20,
              }}
            >
              🎉
            </Text>

            <Text
              style={{
                fontSize: 32,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                textAlign: "center",
                marginBottom: 16,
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
                textAlign: "center",
                ...createTextShadow(),
              }}
            >
              Loading your party...
            </Text>
          </GlassPanel>
        </View>
      </NightSkyBackground>
    );
  }

  return null;
}
