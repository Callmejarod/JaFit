import { View, Text, StyleSheet, Pressable } from "react-native";
import { Link, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext"
import * as SecureStore from "expo-secure-store";


export default function HomeScreen() {

  const router = useRouter();

    const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("access_token");

      setIsAuthenticated(false);

      router.replace("/login");

      console.log("User successfully logged out!");


    } catch (error){
      console.error("Logout Failed:", error);
    }
  }

  const { isAuthenticated, isLoading, setIsAuthenticated } = useAuth();

  useEffect(() => {
    console.log("Auth loading:", isLoading);
    console.log("Authenticated:", isAuthenticated);
  }, [isAuthenticated, isLoading]) 

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Jafit!</Text>
      <Text>Your fitness journey starts here.</Text>

      <Link href="/login" asChild>
        <Pressable
          style={styles.button}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </Pressable>
        </Link>

        <Pressable style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Log Out</Text>
        </Pressable>
    </View>
  );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "green",
  },

  button: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },

  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

});
