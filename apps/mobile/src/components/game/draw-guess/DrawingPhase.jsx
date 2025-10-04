import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Clock, Palette, Trash2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import GlassPanel from "@/components/GlassPanel";
import DrawingCanvas from "./DrawingCanvas";
import { usePartyTheme, createGlowStyle } from "@/utils/partyTheme";

export default function DrawingPhase({
  roundData,
  user,
  members,
  timeLeft,
  onSubmitDrawing,
  loading,
}) {
  const { colors } = usePartyTheme();
  const [paths, setPaths] = useState(roundData.drawing_data || []);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [lastSavedPathsLength, setLastSavedPathsLength] = useState(
    roundData.drawing_data?.length || 0,
  );

  const isDrawer = roundData.drawer_user_id === user.user_id;
  const drawer = members.find((m) => m.user_id === roundData.drawer_user_id);

  // Update local paths only if server data has more paths than we have locally
  // This prevents overwriting local drawings with server data
  useEffect(() => {
    const serverPaths = roundData.drawing_data || [];
    if (serverPaths.length > paths.length) {
      setPaths(serverPaths);
      setLastSavedPathsLength(serverPaths.length);
    }
  }, [roundData.drawing_data, paths.length]);

  // Auto-save drawing every few seconds if there are unsaved changes
  useEffect(() => {
    if (isDrawer && paths.length > lastSavedPathsLength) {
      const saveTimer = setTimeout(() => {
        onSubmitDrawing(paths);
        setLastSavedPathsLength(paths.length);
      }, 2000); // Save after 2 seconds of no new strokes

      return () => clearTimeout(saveTimer);
    }
  }, [paths, lastSavedPathsLength, isDrawer, onSubmitDrawing]);

  const handlePathsChange = (newPaths) => {
    setPaths(newPaths);
    // Don't auto-save immediately, let the timer handle it
  };

  const handleClearCanvas = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const emptyPaths = [];
    setPaths(emptyPaths);
    onSubmitDrawing(emptyPaths);
    setLastSavedPathsLength(0);
  };

  const handleFinishDrawing = () => {
    onSubmitDrawing(paths, true); // true indicates finished drawing
    setLastSavedPathsLength(paths.length);
  };

  const colorOptions = [
    "#000000", // Black
    "#FF0000", // Red
    "#00FF00", // Green
    "#0000FF", // Blue
    "#FFA500", // Orange
    "#800080", // Purple
    "#FF1493", // Pink
    "#8B4513", // Brown
  ];

  if (isDrawer) {
    return (
      <View style={{ flex: 1 }}>
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
              justifyContent: "center",
            }}
          >
            <Palette size={20} color={colors.accent} />
            <Text
              style={{
                fontSize: 18,
                fontFamily: "Inter_700Bold",
                color: colors.textPrimary,
                marginLeft: 8,
              }}
            >
              You're the Artist!
            </Text>
          </View>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            Draw this:
          </Text>
          <Text
            style={{
              fontSize: 18,
              fontFamily: "Inter_700Bold",
              color: colors.accent,
              textAlign: "center",
              marginBottom: 15,
              ...createGlowStyle(colors.accent, 6),
            }}
          >
            "{roundData.prompt}"
          </Text>

          {timeLeft !== null && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Clock size={16} color={colors.textSecondary} />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_600SemiBold",
                  color: timeLeft <= 15 ? colors.error : colors.textSecondary,
                  marginLeft: 8,
                }}
              >
                {timeLeft}s to draw
              </Text>
            </View>
          )}
        </GlassPanel>

        {/* Drawing Canvas */}
        <View style={{ alignItems: "center", marginBottom: 20 }}>
          <DrawingCanvas
            paths={paths}
            onPathsChange={handlePathsChange}
            strokeColor={strokeColor}
            strokeWidth={4}
          />
        </View>

        {/* Drawing Tools */}
        <GlassPanel style={{ marginBottom: 20 }} opacity={0.15}>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            Choose Color
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              marginBottom: 15,
            }}
          >
            {colorOptions.map((color) => (
              <TouchableOpacity
                key={color}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: color,
                  margin: 6,
                  borderWidth: strokeColor === color ? 3 : 1,
                  borderColor:
                    strokeColor === color
                      ? colors.accent
                      : "rgba(255,255,255,0.3)",
                }}
                onPress={() => {
                  setStrokeColor(color);
                  Haptics.selectionAsync();
                }}
              />
            ))}
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: 12,
              padding: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={handleClearCanvas}
          >
            <Trash2 size={16} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 14,
                fontFamily: "Inter_600SemiBold",
                color: colors.textSecondary,
                marginLeft: 8,
              }}
            >
              Clear Canvas
            </Text>
          </TouchableOpacity>
        </GlassPanel>

        {/* Finish Drawing Button */}
        {paths.length > 0 && (
          <TouchableOpacity
            style={{
              backgroundColor: colors.primaryButton,
              borderRadius: 16,
              padding: 16,
              alignItems: "center",
              ...createGlowStyle(colors.accent, 6),
            }}
            onPress={handleFinishDrawing}
            disabled={loading}
          >
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_700Bold",
                color: colors.primaryButtonText,
              }}
            >
              {loading ? "Finishing..." : "Done Drawing!"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // Non-drawer view - waiting for artist
  return (
    <View style={{ flex: 1 }}>
      <GlassPanel style={{ marginBottom: 20 }} opacity={0.2}>
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_700Bold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          🎨 Drawing in Progress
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
          {drawer?.display_name} is drawing something amazing!
        </Text>

        {timeLeft !== null && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Clock size={16} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_600SemiBold",
                color: timeLeft <= 15 ? colors.error : colors.textSecondary,
                marginLeft: 8,
              }}
            >
              {timeLeft}s remaining
            </Text>
          </View>
        )}
      </GlassPanel>

      {/* Live Drawing Preview */}
      {roundData.drawing_data && roundData.drawing_data.length > 0 && (
        <View style={{ alignItems: "center", marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              color: colors.textSecondary,
              marginBottom: 10,
            }}
          >
            Live Preview
          </Text>
          <DrawingCanvas
            paths={roundData.drawing_data}
            onPathsChange={() => {}} // Read-only for non-drawers
            strokeColor="#000000"
            strokeWidth={4}
          />
        </View>
      )}

      <GlassPanel opacity={0.15}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: colors.textPrimary,
            textAlign: "center",
            marginBottom: 10,
          }}
        >
          ⏳ Please Wait
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_400Regular",
            color: colors.textSecondary,
            textAlign: "center",
          }}
        >
          Get ready to guess what's being drawn!
        </Text>
      </GlassPanel>
    </View>
  );
}
