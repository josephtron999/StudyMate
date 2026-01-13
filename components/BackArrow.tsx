import { router } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";

interface BackArrowProps {
  onPress?: () => void;
  color?: string;
  variant?: "light" | "dark";
}

export const BackArrow = ({
  onPress,
  color,
  variant = "light",
}: BackArrowProps) => {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  const arrowColor = color || (variant === "dark" ? "#ffffff" : "#1e293b");
  const bgClass =
    variant === "dark"
      ? "bg-white/20 active:bg-white/30"
      : "bg-slate-100 active:bg-slate-200";

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.button /* class: 'h-10 w-10 items-center justify-center rounded-full' */,
        variant === "dark"
          ? styles.buttonDark /* 'bg-white/20 active:bg-white/30' */
          : styles.buttonLight /* 'bg-slate-100 active:bg-slate-200' */,
      ]}
    >
      <View
        style={[
          styles.arrow /* class: 'h-3 w-3 border-b-2 border-l-2' */,
          {
            borderColor: arrowColor,
            marginLeft: 4,
            transform: [{ rotate: "-315deg" }],
          },
        ]}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 40,
    width: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
  },
  buttonDark: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  buttonLight: {
    backgroundColor: "#f1f5f9",
  },
  arrow: {
    height: 12,
    width: 12,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
});
