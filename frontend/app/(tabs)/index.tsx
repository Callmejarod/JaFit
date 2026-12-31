import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import ProgressBar from "@/components/ProgressBar";
import { useAuth } from "../../context/AuthContext";
import * as SecureStore from "expo-secure-store";

// Types
type User = {
  username: string;
  email: string;
  created_at: string;
};

type DailySummary = {
  date: string;
  calorie_target: number;
  calories_remaining: number;
  total_calories: number;

  target_macros: {
    protein_grams: number;
    carbohydrate_grams: number;
    fat_grams: number;
  };

  total_macros: {
    total_protein: number;
    total_carbohydrate: number;
    total_fat: number;
  };

  macros_remaining: {
    protein_remains: number;
    carbohydrate_remains: number;
    fat_remains: number;
  };
};

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);

  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const { setIsAuthenticated } = useAuth();

  const todaysDate: Date = new Date();

  const todaysDateQuery: string = todaysDate.toLocaleDateString("en-CA");

  const formattedDate: string = todaysDate
    .toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    .replace(",", "");

  // Fetch User
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await SecureStore.getItemAsync("access_token");

        if (!token) {
          console.log("No authentication token found.");
          return;
        }

        const response = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/users/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch user: ${response.status}`);
        }

        const data: User = await response.json();

        setUser(data);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    fetchUser();
  }, []);

  // Fetch Dashboard data
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchDailySummary = async () => {
        try {
          const token = await SecureStore.getItemAsync("access_token");

          if (!token) {
            console.log("No authentication token found.");
            return;
          }

          const response = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL}/dashboard/daily?date=${todaysDateQuery}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (!response.ok) {
            throw new Error(
              `Failed to fetch daily summary: ${response.status}`,
            );
          }

          const data: DailySummary = await response.json();

          if (isActive) {
            setDailySummary(data);
          }
        } catch (error) {
          console.error("Fetching Summary Data Failed:", error);
        } finally {
          if (isActive) {
            setSummaryLoading(false);
          }
        }
      };

      fetchDailySummary();

      return () => {
        isActive = false;
      };
    }, [todaysDateQuery]),
  );

  // Handle Logout
  const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("access_token");

      setIsAuthenticated(false);

      console.log("User successfully logged out!");
    } catch (error) {
      console.error("Logout Failed:", error);
    }
  };

  const caloriesConsumed = dailySummary?.total_calories ?? 0;
  const calorieTarget = dailySummary?.calorie_target ?? 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Welcome Back, {user?.username ?? "Athlete"}!
        </Text>
        <Text style={styles.subtitle}>Let&apos;s make today count.</Text>
        <Text style={styles.date}>Today, {formattedDate}</Text>
      </View>

      <View style={styles.calorieCard}>
        <Text style={styles.cardTitle}>Daily Calories</Text>

        {summaryLoading ? (
          <Text style={styles.cardTitle}>Loading...</Text>
        ) : dailySummary ? (
          <>
            <View style={styles.rowContainer}>
              <View>
                <Text style={styles.calorieText}>
                  {Math.round(dailySummary.total_calories)} /{" "}
                  {Math.round(dailySummary.calorie_target)}
                </Text>
                <Text style={styles.remainingText}>kcal</Text>
              </View>

              <View>
                <Text style={styles.calorieText}>
                  {Math.round(dailySummary.calories_remaining)}
                </Text>
                <Text style={styles.remainingText}>kcal left</Text>
              </View>
            </View>

            <ProgressBar
              consumed={caloriesConsumed}
              target={calorieTarget}
              color="#375C47"
            />

            <View style={styles.macrosContainer}>
              <View style={styles.macroCard}>
                <Text style={styles.remainingText}>Protein</Text>
                <Text style={styles.macroText}>
                  <Text style={{ fontWeight: "bold" }}>
                    {Math.round(dailySummary.total_macros.total_protein)} g{" "}
                  </Text>
                  / {Math.round(dailySummary.target_macros.protein_grams)}
                </Text>
                <ProgressBar
                  consumed={Math.round(dailySummary.total_macros.total_protein)}
                  target={Math.round(dailySummary.target_macros.protein_grams)}
                  color="#537859"
                />
              </View>
              <View style={styles.macroCard}>
                <Text style={styles.remainingText}>Carbs</Text>
                <Text style={styles.macroText}>
                  <Text style={{ fontWeight: "bold" }}>
                    {Math.round(dailySummary.total_macros.total_carbohydrate)}{" "}
                    g{" "}
                  </Text>
                  / {Math.round(dailySummary.target_macros.carbohydrate_grams)}
                </Text>
                <ProgressBar
                  consumed={Math.round(
                    dailySummary.total_macros.total_carbohydrate,
                  )}
                  target={Math.round(
                    dailySummary.target_macros.carbohydrate_grams,
                  )}
                  color="#A99566"
                />
              </View>
              <View style={styles.macroCard}>
                <Text style={styles.remainingText}>Fats</Text>
                <Text style={styles.macroText}>
                  <Text style={{ fontWeight: "bold" }}>
                    {Math.round(dailySummary.total_macros.total_fat)} g{" "}
                  </Text>
                  / {Math.round(dailySummary.target_macros.fat_grams)}
                </Text>
                <ProgressBar
                  consumed={Math.round(dailySummary.total_macros.total_fat)}
                  target={Math.round(dailySummary.target_macros.fat_grams)}
                  color="#8E9F8A"
                />
              </View>
            </View>
          </>
        ) : (
          <Text style={styles.remainingText}>
            Unable to load today&apos;s nutrition data.
          </Text>
        )}
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F3",
    padding: 5,
  },

  scrollContent: {
    paddingHorizontal: 25,
    paddingBottom: 30,
  },

  header: {
    marginTop: 70,
    marginBottom: 25,
  },

  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#244733",
  },

  subtitle: {
    fontSize: 15,
    color: "#66776A",
    marginTop: 5,
  },

  date: {
    marginTop: 20,
    fontSize: 15,
    color: "#253D33",
  },

  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  calorieCard: {
    flex: 1,
    padding: 20,
    marginBottom: 25,
    backgroundColor: "#E5EBDD",
    borderRadius: 24,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#253D33",
    marginBottom: 15,
  },

  calorieText: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#253D33",
    paddingRight: 10,
  },

  remainingText: {
    fontSize: 14,
    color: "#6B756A",
  },

  macrosContainer: {
    marginTop: 20,
    padding: 10,
    paddingRight: 30,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  macroCard: {
    gap: 6,
  },

  macroText: {
    fontSize: 16,
  },

  logoutButton: {
    backgroundColor: "#244733",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  logoutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
