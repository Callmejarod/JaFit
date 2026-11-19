import { createContext, useContext, useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";


type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  setIsAuthenticated: (value: boolean) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({children }: { children: React.ReactNode }) {

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {

    const checkAuthentication = async () => {
      try {
        const token = await SecureStore.getItemAsync("access_token");

        if (!token) {
          setIsAuthenticated(false);
          return;
        }

        const response = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/users/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);

            if (response.status === 401) {
                await SecureStore.deleteItemAsync("access_token");
            }
        }

      } catch (error) {
        console.error("Authentication check failed:", error);
        setIsAuthenticated(false);

      } finally {
        setIsLoading(false);
      }
    };

    checkAuthentication();

  }, []);

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, setIsAuthenticated}}>
            {children}
        </AuthContext.Provider>
    )

    
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context
}