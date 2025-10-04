import { useColorScheme } from "react-native";

export const usePartyTheme = () => {
  const colorScheme = useColorScheme();

  const colors = {
    // Elegant glass gradient with subtle depth
    gradientStart: "#0f0817", // Deep elegant purple-black
    gradientMiddle: "#1a1625", // Subtle purple-grey
    gradientEnd: "#25222e", // Light purple-grey

    // Refined glass panel colors - with subtle tints
    glassDark: "rgba(255, 255, 255, 0.06)",
    glassLight: "rgba(255, 255, 255, 0.08)",
    glassBorder: "rgba(255, 255, 255, 0.12)",
    glassHeavy: "rgba(255, 255, 255, 0.15)", // For more prominent elements

    // Clean text colors
    textPrimary: "#ffffff",
    textSecondary: "rgba(255, 255, 255, 0.85)",
    textTertiary: "rgba(255, 255, 255, 0.55)",

    // Subtle glass tints - beautiful but muted
    accent: "rgba(180, 160, 255, 0.3)", // Subtle lavender tint
    accentSecondary: "rgba(160, 180, 255, 0.25)", // Subtle periwinkle tint
    accentTertiary: "rgba(140, 200, 255, 0.2)", // Subtle ice blue tint
    success: "rgba(140, 255, 180, 0.25)", // Subtle mint tint
    warning: "rgba(255, 200, 140, 0.25)", // Subtle cream tint
    error: "rgba(255, 160, 180, 0.25)", // Subtle rose tint

    // Refined button colors - with subtle color tints
    primaryButton: "rgba(180, 160, 255, 0.2)", // Glass with subtle lavender tint
    primaryButtonText: "#ffffff",
    secondaryButton: "rgba(255, 255, 255, 0.08)",
    secondaryButtonText: "#ffffff",

    // Game colors - refined with subtle tints
    hostColor: "rgba(255, 200, 120, 0.4)", // Subtle gold
    readyColor: "rgba(140, 255, 180, 0.4)", // Subtle green
    notReadyColor: "rgba(255, 160, 180, 0.4)", // Subtle red

    // Elegant avatar emojis - replacing colors
    avatarEmojis: [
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
    ],

    // Keeping some avatar colors for legacy support
    avatarColors: [
      "rgba(180, 160, 255, 0.8)", // Muted lavender
      "rgba(160, 180, 255, 0.8)", // Muted periwinkle
      "rgba(140, 200, 255, 0.8)", // Muted sky blue
      "rgba(140, 255, 200, 0.8)", // Muted mint
      "rgba(255, 200, 160, 0.8)", // Muted peach
      "rgba(255, 160, 200, 0.8)", // Muted rose
      "rgba(200, 160, 255, 0.8)", // Muted orchid
      "rgba(180, 200, 255, 0.8)", // Muted powder blue
    ],
  };

  return { colors, isDark: true };
};

// Refined glassmorphism utility function - much more subtle
export const createGlassStyle = (
  opacity = 0.08,
  blur = 20,
  borderOpacity = 0.15,
) => ({
  backgroundColor: `rgba(255, 255, 255, ${opacity})`,
  borderWidth: 1,
  borderColor: `rgba(255, 255, 255, ${borderOpacity})`,
  backdropFilter: `blur(${blur}px)`,
  shadowColor: "rgba(255, 255, 255, 0.05)",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  shadowRadius: 8,
  elevation: 4,
});

// Premium glassmorphism for special elements - still subtle
export const createUltraGlassStyle = (
  opacity = 0.12,
  blur = 25,
  borderOpacity = 0.2,
) => ({
  backgroundColor: `rgba(255, 255, 255, ${opacity})`,
  borderWidth: 1,
  borderColor: `rgba(255, 255, 255, ${borderOpacity})`,
  backdropFilter: `blur(${blur}px)`,
  shadowColor: "rgba(255, 255, 255, 0.08)",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.25,
  shadowRadius: 12,
  elevation: 6,
});

// Utility function for text shadows that work on night sky
export const createTextShadow = (strength = "medium") => {
  const shadows = {
    light: {
      textShadowColor: "rgba(0, 0, 0, 0.3)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
    },
    medium: {
      textShadowColor: "rgba(0, 0, 0, 0.5)",
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 3,
    },
    strong: {
      textShadowColor: "rgba(0, 0, 0, 0.7)",
      textShadowOffset: { width: 2, height: 2 },
      textShadowRadius: 4,
    },
  };
  return shadows[strength] || shadows.medium;
};

// Subtle glow effect utility
export const createGlowStyle = (
  color = "rgba(255, 255, 255, 0.3)",
  radius = 8,
  intensity = 0.3,
) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: intensity,
  shadowRadius: radius,
  elevation: radius,
});

// Utility for creating elegant glassmorphic buttons
export const createGlassButtonStyle = (
  isActive = false,
  tintColor = "rgba(255, 255, 255, 0.1)",
) => ({
  backgroundColor: isActive
    ? `rgba(255, 255, 255, 0.15)`
    : `rgba(255, 255, 255, 0.08)`,
  borderWidth: 1,
  borderColor: isActive
    ? `rgba(255, 255, 255, 0.25)`
    : `rgba(255, 255, 255, 0.15)`,
  backdropFilter: `blur(${isActive ? 25 : 20}px)`,
  shadowColor: isActive ? "rgba(255, 255, 255, 0.1)" : "transparent",
  shadowOffset: { width: 0, height: isActive ? 4 : 2 },
  shadowOpacity: isActive ? 0.3 : 0.1,
  shadowRadius: isActive ? 8 : 4,
  elevation: isActive ? 4 : 2,
});
