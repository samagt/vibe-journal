import React from "react";
import { Text } from "react-native";

type IconSymbolProps = {
  name?: string;
  color?: string;
  size?: number;
};

/**
 * Simple placeholder implementation for IconSymbol.
 * It just renders the name as text. You can later replace this
 * with a real icon library (e.g., @expo/vector-icons) if you want.
 */
export function IconSymbol({ name = "●", color = "#000", size = 16 }: IconSymbolProps) {
  return (
    <Text style={{ color, fontSize: size }}>
      {name}
    </Text>
  );
}
