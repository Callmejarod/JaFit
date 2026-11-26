import { View, StyleSheet } from "react-native";

type ProgressBarProps = {
  consumed: number;
  target: number;
  color: string;
};

export default function ProgressBar({
  consumed,
  target,
  color,
}: ProgressBarProps) {
  // calculate progress
  const calorieProgress =
    target > 0 ? Math.max(0, Math.min((consumed / target) * 100, 100)) : 0;

  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${calorieProgress}%`,
            backgroundColor: `${color}`,
          },
        ]}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  progressTrack: {
    marginTop: 10,
    height: 8,
    backgroundColor: "#CBD7C1",
    borderRadius: 20,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 20,
  },
});
