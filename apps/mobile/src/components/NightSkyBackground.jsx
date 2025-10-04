import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePartyTheme } from '../utils/partyTheme';

const { width, height } = Dimensions.get('window');

const Star = ({ x, y, size, opacity, animValue }) => {
  const { colors } = usePartyTheme();
  
  const animatedOpacity = animValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [opacity * 0.3, opacity, opacity * 0.5],
  });
  
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        backgroundColor: colors.textPrimary,
        borderRadius: size / 2,
        opacity: animatedOpacity,
      }}
    />
  );
};

const ShootingStar = ({ animValue }) => {
  const { colors } = usePartyTheme();
  
  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, width + 100],
  });
  
  const opacity = animValue.interpolate({
    inputRange: [0, 0.1, 0.9, 1],
    outputRange: [0, 1, 1, 0],
  });
  
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: height * 0.2,
        transform: [{ translateX }],
        opacity,
      }}
    >
      <View
        style={{
          width: 60,
          height: 2,
          backgroundColor: colors.accent,
          shadowColor: colors.accent,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 4,
        }}
      />
    </Animated.View>
  );
};

export default function NightSkyBackground({ children }) {
  const { colors } = usePartyTheme();
  
  // Create star animations
  const starAnimations = useRef([]);
  const shootingStarAnim = useRef(new Animated.Value(0)).current;
  
  // Generate random stars
  const stars = useRef([]);
  if (stars.current.length === 0) {
    for (let i = 0; i < 50; i++) {
      stars.current.push({
        id: i,
        x: Math.random() * width,
        y: Math.random() * height * 0.6, // Keep stars in upper 60% of screen
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.8 + 0.2,
        animValue: new Animated.Value(0),
      });
      
      starAnimations.current[i] = stars.current[i].animValue;
    }
  }
  
  useEffect(() => {
    // Start star twinkling animations
    starAnimations.current.forEach((anim, index) => {
      const startTwinkling = () => {
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 2000 + Math.random() * 2000,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 2000 + Math.random() * 2000,
            useNativeDriver: true,
          }),
        ]).start(() => startTwinkling());
      };
      
      // Start each star with a random delay
      setTimeout(startTwinkling, Math.random() * 3000);
    });
    
    // Start shooting star animation
    const startShootingStar = () => {
      Animated.timing(shootingStarAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      }).start(() => {
        shootingStarAnim.setValue(0);
        // Next shooting star in 10-30 seconds
        setTimeout(startShootingStar, 10000 + Math.random() * 20000);
      });
    };
    
    // First shooting star in 5-15 seconds
    setTimeout(startShootingStar, 5000 + Math.random() * 10000);
  }, []);
  
  return (
    <View style={{ flex: 1 }}>
      {/* Gradient background */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Stars */}
      {stars.current.map((star) => (
        <Star
          key={star.id}
          x={star.x}
          y={star.y}
          size={star.size}
          opacity={star.opacity}
          animValue={star.animValue}
        />
      ))}
      
      {/* Shooting star */}
      <ShootingStar animValue={shootingStarAnim} />
      
      {/* Content */}
      {children}
    </View>
  );
}