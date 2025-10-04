import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Send, Smile } from "lucide-react-native";
import GlassPanel from "../GlassPanel";
import { usePartyTheme } from "../../utils/partyTheme";
import { ChatItem } from "./ChatItem";

const EMOJIS = ["👏", "😂", "😱", "🎉", "❤️", "😍", "🔥", "🎮", "🎊", "⚡"];

export function ChatSection({ chatMessages, onSendMessage, onSendEmoji }) {
  const { colors } = usePartyTheme();
  const [newMessage, setNewMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const chatScrollRef = useRef(null);
  const messageInputRef = useRef(null);

  useEffect(() => {
    if (chatScrollRef.current && chatMessages.length > 0) {
      setTimeout(
        () => chatScrollRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    }
  }, [chatMessages]);

  const handleSend = async () => {
    const success = await onSendMessage(newMessage);
    if (success) {
      setNewMessage("");
      messageInputRef.current?.blur();
      setShowEmojiPicker(false);
    }
  };

  const handleEmoji = (emoji) => {
    onSendEmoji(emoji);
    setShowEmojiPicker(false);
  };

  return (
    <View>
      <View style={{ height: 200, marginTop: 16 }}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: colors.textPrimary,
            }}
          >
            Party Chat
          </Text>
        </View>

        <GlassPanel
          style={{ flex: 1, marginHorizontal: 20, padding: 0 }}
          opacity={0.15}
        >
          <FlatList
            ref={chatScrollRef}
            data={chatMessages}
            keyExtractor={(item) => item.message_id.toString()}
            renderItem={({ item }) => <ChatItem message={item} />}
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
          />
        </GlassPanel>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingTop: 8,
            gap: 8,
          }}
        >
          <TouchableOpacity
            onPress={() => setShowEmojiPicker(!showEmojiPicker)}
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderRadius: 12,
              padding: 12,
            }}
          >
            <Smile size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <TextInput
            ref={messageInputRef}
            style={{
              flex: 1,
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderWidth: 1,
              borderColor: colors.glassBorder,
              borderRadius: 12,
              padding: 12,
              fontSize: 16,
              fontFamily: "Inter_400Regular",
              color: colors.textPrimary,
            }}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Say something..."
            placeholderTextColor={colors.textTertiary}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            onFocus={() => setShowEmojiPicker(false)}
          />

          <TouchableOpacity
            onPress={handleSend}
            style={{
              backgroundColor: colors.primaryButton,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <Send size={20} color={colors.primaryButtonText} />
          </TouchableOpacity>
        </View>
      </View>
      {showEmojiPicker && (
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            borderTopWidth: 1,
            borderColor: colors.glassBorder,
            paddingHorizontal: 20,
            paddingVertical: 12,
          }}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {EMOJIS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                onPress={() => handleEmoji(emoji)}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  borderRadius: 12,
                  padding: 12,
                  marginRight: 8,
                }}
              >
                <Text style={{ fontSize: 24 }}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
