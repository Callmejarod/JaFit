import { View, Text, StyleSheet } from "react-native";
import type { Meal } from "@/components/MealCard";

type DailyNutritionCardProps = {
  meals: Meal[];
};

export default function DailyNutritionCard({ meals }: DailyNutritionCardProps) {
  const totals = meals
    .flatMap((meal) => meal.items)
    .reduce(
      (total, item) => ({
        calories: total.calories + item.calories,
        protein: total.protein + item.protein,
        carbohydrate: total.carbohydrate + item.carbohydrate,
        fat: total.fat + item.fat,
      }),
      {
        calories: 0,
        protein: 0,
        carbohydrate: 0,
        fat: 0,
      },
    );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Daily Nutrition</Text>

      {/* Total Calories */}
      <View style={styles.calorieContainer}>
        <Text style={styles.calorieValue}>{Math.round(totals.calories)}</Text>

        <Text style={styles.calorieLabel}>kcal consumed</Text>
      </View>

      <View style={styles.divider} />

      {/* Total Macros */}
      <View style={styles.macrosContainer}>
        <View style={styles.macroCard}>
          <Text style={styles.macroLabel}>Protein</Text>

          <Text style={[styles.macroValue, { color: "#537859" }]}>
            {Math.round(totals.protein)}g
          </Text>
        </View>

        <View style={styles.macroCard}>
          <Text style={styles.macroLabel}>Carbs</Text>

          <Text style={[styles.macroValue, { color: "#A99566" }]}>
            {Math.round(totals.carbohydrate)}g
          </Text>
        </View>

        <View style={styles.macroCard}>
          <Text style={styles.macroLabel}>Fats</Text>

          <Text style={[styles.macroValue, { color: "#8E9F8A" }]}>
            {Math.round(totals.fat)}g
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#E5EBDD",
    borderRadius: 24,
    padding: 20,
    marginBottom: 25,
    gap: 15,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#244733",
  },

  calorieContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },

  calorieValue: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#244733",
  },

  calorieLabel: {
    fontSize: 14,
    color: "#66776A",
  },

  divider: {
    height: 1,
    backgroundColor: "#CBD7C1",
  },

  macrosContainer: {
    flexDirection: "row",
    gap: 10,
  },

  macroCard: {
    flex: 1,
    backgroundColor: "#F5F7F3",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 5,
  },

  macroLabel: {
    fontSize: 13,
    color: "#66776A",
  },

  macroValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
});
