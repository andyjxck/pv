import React, { useState, useRef } from "react";
import { View, PanResponder, Dimensions } from "react-native";
import Svg, { Path } from "react-native-svg";

const { width } = Dimensions.get("window");
const CANVAS_SIZE = width - 40; // 20px margin on each side

export default function DrawingCanvas({ onPathsChange, paths = [], strokeColor = "#ffffff", strokeWidth = 3 }) {
  const [currentPath, setCurrentPath] = useState("");
  const pathRef = useRef("");
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const newPath = `M${locationX.toFixed(2)},${locationY.toFixed(2)}`;
        pathRef.current = newPath;
        setCurrentPath(newPath);
      },

      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const newPath = `${pathRef.current} L${locationX.toFixed(2)},${locationY.toFixed(2)}`;
        pathRef.current = newPath;
        setCurrentPath(newPath);
      },

      onPanResponderRelease: () => {
        if (pathRef.current) {
          const newPaths = [...paths, {
            d: pathRef.current,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            fill: "none",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }];
          onPathsChange(newPaths);
          setCurrentPath("");
          pathRef.current = "";
        }
      },
    })
  ).current;

  return (
    <View
      style={{
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        borderRadius: 16,
        overflow: "hidden",
      }}
      {...panResponder.panHandlers}
    >
      <Svg
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
      >
        {/* Render all completed paths */}
        {paths.map((pathData, index) => (
          <Path
            key={index}
            d={pathData.d}
            stroke={pathData.stroke}
            strokeWidth={pathData.strokeWidth}
            fill={pathData.fill}
            strokeLinecap={pathData.strokeLinecap}
            strokeLinejoin={pathData.strokeLinejoin}
          />
        ))}
        
        {/* Render current drawing path */}
        {currentPath && (
          <Path
            d={currentPath}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </Svg>
    </View>
  );
}