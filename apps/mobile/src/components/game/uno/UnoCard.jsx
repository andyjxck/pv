import React from "react";
import { View, Text } from "react-native";
import { SkipForward, RotateCcw, Plus, Zap } from "lucide-react-native";

const CARD_COLORS = {
  red: '#EF4444',
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  black: '#1F2937',
};

const CARD_SIZES = {
  small: { width: 50, height: 75, fontSize: 14 },
  medium: { width: 70, height: 105, fontSize: 18 },
  large: { width: 90, height: 135, fontSize: 24 },
};

export default function UnoCard({ card, size = "medium", wildColor = null }) {
  const cardSize = CARD_SIZES[size];
  
  if (!card) return null;

  // Deck back
  if (card.type === 'back' || card.value === 'deck') {
    return (
      <View
        style={{
          width: cardSize.width,
          height: cardSize.height,
          backgroundColor: '#1F2937',
          borderRadius: 8,
          borderWidth: 2,
          borderColor: '#374151',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: 'white', fontSize: cardSize.fontSize, fontFamily: "Inter_700Bold" }}>
          UNO
        </Text>
      </View>
    );
  }

  const backgroundColor = card.type === 'wild' 
    ? (wildColor ? CARD_COLORS[wildColor] : '#1F2937')
    : CARD_COLORS[card.color];

  const textColor = card.color === 'yellow' ? '#000000' : '#FFFFFF';

  const renderCardContent = () => {
    if (card.type === 'number') {
      return (
        <Text
          style={{
            fontSize: cardSize.fontSize * 1.5,
            fontFamily: "Inter_900Black",
            color: textColor,
          }}
        >
          {card.value}
        </Text>
      );
    }

    if (card.type === 'action') {
      const iconSize = cardSize.fontSize;
      switch (card.value) {
        case 'skip':
          return <SkipForward size={iconSize} color={textColor} />;
        case 'reverse':
          return <RotateCcw size={iconSize} color={textColor} />;
        case 'draw_two':
          return (
            <View style={{ alignItems: 'center' }}>
              <Plus size={iconSize} color={textColor} />
              <Text
                style={{
                  fontSize: cardSize.fontSize * 0.6,
                  fontFamily: "Inter_700Bold",
                  color: textColor,
                }}
              >
                2
              </Text>
            </View>
          );
        default:
          return null;
      }
    }

    if (card.type === 'wild') {
      const iconSize = cardSize.fontSize;
      if (card.value === 'wild_draw_four') {
        return (
          <View style={{ alignItems: 'center' }}>
            <Zap size={iconSize} color={textColor} />
            <Text
              style={{
                fontSize: cardSize.fontSize * 0.6,
                fontFamily: "Inter_700Bold",
                color: textColor,
              }}
            >
              +4
            </Text>
          </View>
        );
      } else {
        return (
          <View
            style={{
              width: iconSize * 1.5,
              height: iconSize * 1.5,
              borderRadius: iconSize * 0.75,
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontSize: cardSize.fontSize * 0.7,
                fontFamily: "Inter_700Bold",
                color: textColor,
              }}
            >
              W
            </Text>
          </View>
        );
      }
    }

    return null;
  };

  return (
    <View
      style={{
        width: cardSize.width,
        height: cardSize.height,
        backgroundColor,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
      }}
    >
      {renderCardContent()}
      
      {/* Small indicators in corners for action cards */}
      {(card.type === 'action' || card.type === 'wild') && size !== 'small' && (
        <>
          <View
            style={{
              position: 'absolute',
              top: 4,
              left: 4,
              width: 12,
              height: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              borderRadius: 6,
            }}
          />
          <View
            style={{
              position: 'absolute',
              bottom: 4,
              right: 4,
              width: 12,
              height: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              borderRadius: 6,
              transform: [{ rotate: '180deg' }],
            }}
          />
        </>
      )}
    </View>
  );
}