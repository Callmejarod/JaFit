import { useCallback, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useFocusEffect, useRouter } from "expo-router";
import MealCard, { type Meal } from "@/components/MealCard";
import DailyNutritionCard from "@/components/DailyNutritionCard";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";


export default function FoodScreen() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealsLoading, setMealsLoading] = useState(true);
  const [mealsError, setMealsError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const selectedDateQuery = formatDateForAPI(selectedDate);
  const filteredMeals = meals.filter((meal) => meal.date === selectedDateQuery);

  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const changeDate = (days: number) => {
    setSelectedDate((previousDate) => {
      const newDate = new Date(previousDate);

      newDate.setDate(newDate.getDate() + days);

      return newDate;
    });
  };

  const router = useRouter();

  // Fetch Meals
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchMeals = async () => {
        setMealsLoading(true);
        setMealsError(null);

        try {
          const token = await SecureStore.getItemAsync("access_token");

          if (!token) {
            throw new Error("No authentication token found.");
          }

          const response = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL}/meals/`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch meals: ${response.status}`);
          }

          const data: Meal[] = await response.json();

          if (isActive) {
            setMeals(data);
          }
        } catch (error) {
          console.error("Error fetching meals:", error);

          if (isActive) {
            setMealsError("Unable to load your meals.");
          }
        } finally {
          if (isActive) {
            setMealsLoading(false);
          }
        }
      };

      fetchMeals();

      return () => {
        isActive = false;
      };
    }, []),
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Food Diary</Text>
        <Text style={styles.subtitle}>
          Track your meals and daily nutrition.
        </Text>
      </View>

      {/* Date Selector */}
      <View style={styles.dateSelector}>
        <Pressable
          onPress={() => changeDate(-1)}
          style={styles.dateButton}
          accessibilityLabel="Previous day"
          accessibilityRole="button"
        >
          <Ionicons name="chevron-back" size={24} color="#375C47" />
        </Pressable>

        <Text style={styles.selectedDate}>
          {selectedDateQuery === formatDateForAPI(new Date())
            ? `Today, ${formattedDate}`
            : formattedDate}
        </Text>

        <Pressable
          onPress={() => changeDate(1)}
          style={styles.dateButton}
          accessibilityLabel="Next day"
          accessibilityRole="button"
        >
          <Ionicons name="chevron-forward" size={24} color="#375C47" />
        </Pressable>
      </View>

      {/* Daily Nutrition Summary */}
      {!mealsLoading && !mealsError && (
        <DailyNutritionCard meals={filteredMeals} />
      )}

      {/* Add Meal Button */}
      <Pressable
        style={styles.addMealButton}
        onPress={() =>
          router.push({
            pathname: "/add-meal",
            params: {
              date: selectedDateQuery,
            },
          })
        }
        accessibilityRole="button"
        >
        <Ionicons
          name="add-circle-outline"
          size={24}
          color="#FFFFFF"
        />

        <Text style={styles.addMealButtonText}>
          Add Meal
        </Text>
      </Pressable>

      {/* Meals Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Meals</Text>

        {!mealsLoading && !mealsError && (
          <Text style={styles.mealCount}>
            {filteredMeals.length}{" "}
            {filteredMeals.length === 1 ? "meal" : "meals"}
          </Text>
        )}
      </View>

      {/* Render Meals */}
      {mealsLoading ? (
        <Text style={styles.statusText}>Loading meals...</Text>
      ) : mealsError ? (
        <Text style={styles.statusText}>{mealsError}</Text>
      ) : filteredMeals.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No meals logged yet</Text>
          <Text style={styles.statusText}>
            Your logged meals will appear here.
          </Text>
        </View>
      ) : (
        filteredMeals.map((meal) => <MealCard key={meal._id} meal={meal} />)
      )}
    </ScrollView>
  );
}

function formatDateForAPI(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F3",
    padding: 5,
  },

  scrollContent: {
    paddingHorizontal: 25,
    paddingBottom: 110,
  },

  header: {
    marginTop: 70,
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#244733",
  },

  subtitle: {
    fontSize: 15,
    color: "#66776A",
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#244733",
  },

  mealCount: {
    fontSize: 14,
    color: "#66776A",
  },

  statusText: {
    fontSize: 14,
    color: "#66776A",
  },

  emptyCard: {
    backgroundColor: "#E5EBDD",
    padding: 25,
    borderRadius: 24,
    alignItems: "center",
    gap: 8,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#244733",
  },

  dateSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#E5EBDD",
    borderRadius: 18,
    padding: 10,
    marginBottom: 20,
  },

  dateButton: {
    padding: 10,
  },

  selectedDate: {
    fontSize: 16,
    fontWeight: "600",
    color: "#244733",
  },

  addMealButton: {
    backgroundColor: "#375C47",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    borderRadius: 16,
    gap: 8,
    marginBottom: 25,
  },
  
  addMealButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
