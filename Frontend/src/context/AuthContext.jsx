
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // Fetch the currently authenticated user
  const fetchCurrentUser = async () => {
    const response = await api.get("/users/me");
    const currentUser = response.data.user || response.data;

    setUser(currentUser);
    return currentUser;
  };

  // Login
  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    const receivedToken = response.data.token || response.data.accessToken;

    if (!receivedToken) {
      throw new Error("Token not received from server");
    }

    localStorage.setItem("token", receivedToken);
    setToken(receivedToken);

    // Fetch the actual logged-in user
    const meResponse = await api.get("/users/me");
    const currentUser = meResponse.data.user || meResponse;

    setUser(currentUser);

    return response.data;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  // Refresh current user
  const refreshUser = async () => {
    return fetchCurrentUser();
  };

  // Restore login when page refreshes
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        await fetchCurrentUser();
      } catch (error) {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
