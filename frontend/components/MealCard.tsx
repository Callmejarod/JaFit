
import { View, Text, StyleSheet } from "react-native";

// Types
export type FoodItem = {
  name: string;
  calories: number;
  protein: number;
  carbohydrate: number;
  fat: number;
};

export type Meal = {
  _id: string;
  user_email: string;
  name: string;
  date: string;
  items: FoodItem[];
  description?: string;
};

type MealCardProps = {
  meal: Meal;
};

export default function MealCard({ meal }: MealCardProps) {
  const totals = meal.items.reduce(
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
      {/* Meal Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.mealName}>{meal.name}</Text>
          <Text style={styles.secondaryText}>{meal.date}</Text>
        </View>

        <Text style={styles.totalCalories}>
          {Math.round(totals.calories)} kcal
        </Text>
      </View>

      {/* Description */}
      {meal.description ? (
        <Text style={styles.description}>{meal.description}</Text>
      ) : null}

      <View style={styles.divider} />

      {/* Food Items */}
      {meal.items.map((item, index) => (
        <View key={index} style={styles.foodRow}>
          <View style={styles.foodInfo}>
            <Text style={styles.foodName}>{item.name}</Text>

            <Text style={styles.secondaryText}>
              P: {Math.round(item.protein)}g · C:{" "}
              {Math.round(item.carbohydrate)}g · F:{" "}
              {Math.round(item.fat)}g
            </Text>
          </View>

          <Text style={styles.foodCalories}>
            {Math.round(item.calories)} kcal
          </Text>
        </View>
      ))}

      <View style={styles.divider} />

      {/* Total Macros */}
      <View style={styles.macrosContainer}>
        <View style={styles.macroCard}>
          <Text style={styles.secondaryText}>Protein</Text>
          <Text style={[styles.macroValue, { color: "#537859" }]}>
            {Math.round(totals.protein)}g
          </Text>
        </View>

        <View style={styles.macroCard}>
          <Text style={styles.secondaryText}>Carbs</Text>
          <Text style={[styles.macroValue, { color: "#A99566" }]}>
            {Math.round(totals.carbohydrate)}g
          </Text>
        </View>

        <View style={styles.macroCard}>
          <Text style={styles.secondaryText}>Fats</Text>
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
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 20,
    marginBottom: 15,
    gap: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  headerInfo: {
    flex: 1,
    gap: 4,
  },

  mealName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#244733",
  },

  secondaryText: {
    fontSize: 13,
    color: "#66776A",
  },

  totalCalories: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#375C47",
  },

  description: {
    fontSize: 14,
    color: "#66776A",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5EBDD",
  },

  foodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingVertical: 5,
  },

  foodInfo: {
    flex: 1,
    gap: 4,
  },

  foodName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#253D33",
  },

  foodCalories: {
    fontSize: 14,
    fontWeight: "600",
    color: "#244733",
  },

  macrosContainer: {
    flexDirection: "row",
    gap: 10,
  },

  macroCard: {
    flex: 1,
    backgroundColor: "#F5F7F3",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    gap: 5,
  },

  macroValue: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
