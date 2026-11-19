import { View, Text, Image, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useState } from "react";
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [isPasswordSecure, setIsPasswordSecure] = useState(true);

    const { setIsAuthenticated } = useAuth();

    const router = useRouter();

    const handleLogin = async () => {
        try{

        const formData = new URLSearchParams();

        formData.append("username", email.trim());
        formData.append("password", password);

        const response = await fetch (`${process.env.EXPO_PUBLIC_API_URL}/users/login`, {
        method: "POST",
        headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
        });

        if (!response.ok)
        {
            Alert.alert("login failed.", "Invalid Email or Password.");
            return;
        }

        const data = await response.json();

        await SecureStore.setItemAsync("access_token", data.access_token);

        setIsAuthenticated(true);

        router.replace("/(tabs)");

        } catch(error) {
            console.error("Login request failed:", error);
            Alert.alert("Connection Error", "Unable to connect to the server.");
        }

    };

    return (
        <View style={styles.container}>
            <View style={styles.logoContainer}>
                <Text style={styles.appName}>JaFit</Text>
                <Image 
                source={require("../assets/images/jafit-logo.png")}
                style={styles.logo}
                resizeMode="contain"
                />
            </View>
            <View style={styles.loginContent}>
                <Text style={styles.welcome}>Welcome Back.</Text>
                <Text style={styles.subheading}>Your fitness journey starts here</Text>
  
                <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#888888"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                />

                <View style={styles.passwordContainer}>
                    <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Password"
                    placeholderTextColor="#888888"
                    autoCapitalize="none"
                    secureTextEntry={isPasswordSecure}
                    value={password}
                    onChangeText={setPassword}
                    />

                    <Pressable
                    style={styles.iconContainer}
                    onPress={() => setIsPasswordSecure(!isPasswordSecure)}
                    >
                    <MaterialCommunityIcons
                    name={isPasswordSecure ? 'eye-off' : 'eye'}
                    size={22}
                    color="#232323"
                    />
                    </Pressable>
            </View>

            <Text style={styles.forgotPassword}>Forgot Password?</Text>

            <Pressable style={styles.buttonLogin} onPress={handleLogin}>
                <Text style={styles.buttonText}>Log In</Text>
            </Pressable>
            </View>
        </View>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        paddingTop: 60,
    },

    appName: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#375C47",
    },

    welcome: {
        fontSize: 32,
        fontWeight: "bold",
        color: "#375C47"
    },

    subheading: {
        fontSize: 14,
        color: "#6B756A",

    },

    input: {
        backgroundColor: "#FFFFFF",
        color: "#000000",
        width: "85%",
        padding: 15,
        marginTop: 15,
        fontSize: 16,
        borderWidth: 2,
        borderRadius: 14,
        borderColor: "#D7DECF",
    },

    buttonLogin: {
        backgroundColor: "#375C47",
        width: "85%",
        padding: 15,
        borderRadius: 26,
        marginTop: 20,
        alignItems: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
    },

    passwordContainer: {
        width: "85%",
        position: "relative",
    },

    passwordInput: {
        width: "100%",
        paddingRight: 55,
    },

    iconContainer: {
        position: "absolute",
        right: 10,
        top: 15,
        bottom: 0,
        width: 44,
        justifyContent: "center",
        alignItems: "center",
    },

    forgotPassword: {
        left: 120,
        top: 5,
        padding: 10,
        color: "#375C47"
    },

    logo: {
        width: 45,
        height: 45,
    },

    logoContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 1,
        marginLeft: 25,
    },

    loginContent: {
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 60,
        top: 180,
    }

})