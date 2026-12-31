
import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import type { FoodItem } from "@/components/MealCard";

// Types
type FoodItemInput = {
  id: number;
  name: string;
  calories: string;
  protein: string;
  carbohydrate: string;
  fat: string;
};

type NutritionField =
  | "calories"
  | "protein"
  | "carbohydrate"
  | "fat";

type CreateMealRequest = {
  name: string;
  date: string;
  items: FoodItem[];
  description: string;
};

const nutritionFields: {
  key: NutritionField;
  label: string;
}[] = [
  { key: "calories", label: "Calories (kcal)" },
  { key: "protein", label: "Protein (g)" },
  { key: "carbohydrate", label: "Carbs (g)" },
  { key: "fat", label: "Fat (g)" },
];

function createEmptyItem(id: number): FoodItemInput {
  return {
    id,
    name: "",
    calories: "",
    protein: "",
    carbohydrate: "",
    fat: "",
  };
}

function isValidNumber(value: string): boolean {
  return (
    value.trim() !== "" &&
    /^\d*\.?\d+$/.test(value.trim()) &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
}

export default function AddMealScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();

  const [mealName, setMealName] = useState("");
  const [description, setDescription] = useState("");

  const [items, setItems] = useState<FoodItemInput[]>([
    createEmptyItem(1),
  ]);

  const [isSaving, setIsSaving] = useState(false);

  const nextItemId = useRef(2);
  const savingRef = useRef(false);

  // Add a new food item
  const addFoodItem = () => {
    const newItem = createEmptyItem(nextItemId.current);

    nextItemId.current += 1;

    setItems((previousItems) => [
      ...previousItems,
      newItem,
    ]);
  };

  // Remove a food item
  const removeFoodItem = (id: number) => {
    setItems((previousItems) => {
      if (previousItems.length === 1) {
        return previousItems;
      }

      return previousItems.filter((item) => item.id !== id);
    });
  };

  // Update a specific food item field
  const updateFoodItem = (
    id: number,
    field: Exclude<keyof FoodItemInput, "id">,
    value: string,
  ) => {
    setItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item,
      ),
    );
  };

  // Calculate live nutrition totals
  const totals = items.reduce(
    (total, item) => ({
      calories:
        total.calories +
        (isValidNumber(item.calories)
          ? Number(item.calories)
          : 0),
      protein:
        total.protein +
        (isValidNumber(item.protein)
          ? Number(item.protein)
          : 0),
      carbohydrate:
        total.carbohydrate +
        (isValidNumber(item.carbohydrate)
          ? Number(item.carbohydrate)
          : 0),
      fat:
        total.fat +
        (isValidNumber(item.fat)
          ? Number(item.fat)
          : 0),
    }),
    {
      calories: 0,
      protein: 0,
      carbohydrate: 0,
      fat: 0,
    },
  );

  // Validate the form
  const validateForm = (): boolean => {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert(
        "Invalid Date",
        "Please return to the Food Diary and select a date.",
      );
      return false;
    }

    if (!mealName.trim()) {
      Alert.alert(
        "Missing Meal Name",
        "Please enter a name for your meal.",
      );
      return false;
    }

    for (let index = 0; index < items.length; index++) {
      const item = items[index];

      if (!item.name.trim()) {
        Alert.alert(
          "Missing Food Name",
          `Please enter a name for food item ${index + 1}.`,
        );
        return false;
      }

      for (const field of nutritionFields) {
        if (!isValidNumber(item[field.key])) {
          Alert.alert(
            "Invalid Nutrition Value",
            `Please enter a valid ${field.label.toLowerCase()} value for food item ${index + 1}. Enter 0 if applicable.`,
          );
          return false;
        }
      }
    }

    return true;
  };

  // Save meal to FastAPI
  const handleSaveMeal = async () => {
    if (savingRef.current || !validateForm()) {
      return;
    }

    savingRef.current = true;
    setIsSaving(true);

    try {
      const token =
        await SecureStore.getItemAsync("access_token");

      if (!token) {
        throw new Error("No authentication token found.");
      }

      const payload: CreateMealRequest = {
        name: mealName.trim(),
        date,
        description: description.trim(),
        items: items.map((item) => ({
          name: item.name.trim(),
          calories: Number(item.calories),
          protein: Number(item.protein),
          carbohydrate: Number(item.carbohydrate),
          fat: Number(item.fat),
        })),
      };

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/meals/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const errorBody = await response.text();

        console.error("Meal creation error:", errorBody);

        throw new Error(
          `Failed to create meal: ${response.status}`,
        );
      }

      router.back();
    } catch (error) {
      console.error("Error saving meal:", error);

      Alert.alert(
        "Unable to Save Meal",
        "Something went wrong while saving your meal. Please try again.",
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              disabled={isSaving}
              accessibilityLabel="Go back"
              accessibilityRole="button"
            >
              <Ionicons
                name="chevron-back"
                size={28}
                color="#375C47"
              />
            </Pressable>

            <Text style={styles.title}>Add Meal</Text>
          </View>

          <Text style={styles.subtitle}>
            Log your meal and nutritional information.
          </Text>

          {/* Selected Date */}
          <View style={styles.dateCard}>
            <Ionicons
              name="calendar-outline"
              size={22}
              color="#375C47"
            />

            <Text style={styles.dateText}>{date}</Text>
          </View>

          {/* Meal Information */}
          <Text style={styles.label}>Meal Name</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Chicken Rice"
            placeholderTextColor="#8E9F8A"
            value={mealName}
            onChangeText={setMealName}
            editable={!isSaving}
          />

          <Text style={styles.label}>
            Description (optional)
          </Text>

          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Describe your meal..."
            placeholderTextColor="#8E9F8A"
            value={description}
            onChangeText={setDescription}
            editable={!isSaving}
            multiline
          />

          {/* Food Items */}
          <Text style={styles.sectionTitle}>Food Items</Text>

          {items.map((item, index) => (
            <View key={item.id} style={styles.foodCard}>
              <View style={styles.foodHeader}>
                <Text style={styles.foodTitle}>
                  Food Item {index + 1}
                </Text>

                {items.length > 1 && (
                  <Pressable
                    onPress={() => removeFoodItem(item.id)}
                    disabled={isSaving}
                    accessibilityLabel={`Remove food item ${index + 1}`}
                    accessibilityRole="button"
                  >
                    <Ionicons
                      name="trash-outline"
                      size={22}
                      color="#B85C5C"
                    />
                  </Pressable>
                )}
              </View>

              <Text style={styles.label}>Food Name</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Chicken Breast"
                placeholderTextColor="#8E9F8A"
                value={item.name}
                onChangeText={(value) =>
                  updateFoodItem(item.id, "name", value)
                }
                editable={!isSaving}
              />

              <View style={styles.nutritionGrid}>
                {nutritionFields.map((field) => (
                  <View
                    key={field.key}
                    style={styles.nutritionField}
                  >
                    <Text style={styles.label}>
                      {field.label}
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="0"
                      placeholderTextColor="#8E9F8A"
                      keyboardType="decimal-pad"
                      value={item[field.key]}
                      onChangeText={(value) =>
                        updateFoodItem(
                          item.id,
                          field.key,
                          value,
                        )
                      }
                      editable={!isSaving}
                    />
                  </View>
                ))}
              </View>
            </View>
          ))}

          {/* Add Food Item */}
          <Pressable
            style={styles.addFoodButton}
            onPress={addFoodItem}
            disabled={isSaving}
            accessibilityRole="button"
          >
            <Ionicons
              name="add-circle-outline"
              size={24}
              color="#375C47"
            />

            <Text style={styles.addFoodButtonText}>
              Add Food Item
            </Text>
          </Pressable>

          {/* Meal Totals */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>
              Meal Total
            </Text>

            <Text style={styles.totalCalories}>
              {Math.round(totals.calories)} kcal
            </Text>

            <View style={styles.divider} />

            <View style={styles.macrosContainer}>
              <View style={styles.macroCard}>
                <Text style={styles.macroLabel}>
                  Protein
                </Text>

                <Text
                  style={[
                    styles.macroValue,
                    { color: "#537859" },
                  ]}
                >
                  {totals.protein.toFixed(1)}g
                </Text>
              </View>

              <View style={styles.macroCard}>
                <Text style={styles.macroLabel}>Carbs</Text>

                <Text
                  style={[
                    styles.macroValue,
                    { color: "#A99566" },
                  ]}
                >
                  {totals.carbohydrate.toFixed(1)}g
                </Text>
              </View>

              <View style={styles.macroCard}>
                <Text style={styles.macroLabel}>Fats</Text>

                <Text
                  style={[
                    styles.macroValue,
                    { color: "#8E9F8A" },
                  ]}
                >
                  {totals.fat.toFixed(1)}g
                </Text>
              </View>
            </View>
          </View>

          {/* Save Meal */}
          <Pressable
            style={[
              styles.saveButton,
              isSaving && styles.disabledButton,
            ]}
            onPress={handleSaveMeal}
            disabled={isSaving}
            accessibilityRole="button"
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={24}
                  color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                  Save Meal
                </Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F3",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 25,
    paddingBottom: 30,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 15,
    marginBottom: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#244733",
  },

  subtitle: {
    fontSize: 15,
    color: "#66776A",
    marginBottom: 20,
  },

  dateCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E5EBDD",
    borderRadius: 16,
    padding: 15,
    gap: 10,
    marginBottom: 25,
  },

  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#375C47",
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#244733",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD7C1",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#244733",
    marginBottom: 15,
  },

  descriptionInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#244733",
    marginTop: 10,
    marginBottom: 15,
  },

  foodCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 15,
  },

  foodHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  foodTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#244733",
  },

  nutritionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  nutritionField: {
    width: "48%",
  },

  addFoodButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#375C47",
    borderRadius: 14,
    padding: 15,
    gap: 8,
    marginBottom: 25,
  },

  addFoodButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#375C47",
  },

  summaryCard: {
    backgroundColor: "#E5EBDD",
    borderRadius: 24,
    padding: 20,
    gap: 15,
    marginBottom: 25,
  },

  summaryTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#244733",
  },

  totalCalories: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#244733",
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
    padding: 10,
    alignItems: "center",
    gap: 5,
  },

  macroLabel: {
    fontSize: 13,
    color: "#66776A",
  },

  macroValue: {
    fontSize: 18,
    fontWeight: "bold",
  },

  saveButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#375C47",
    borderRadius: 16,
    padding: 17,
    gap: 8,
  },

  saveButtonText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  disabledButton: {
    opacity: 0.6,
  },
});
