
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("taskflow_token")
  );

  // Restore saved user session
  useEffect(() => {
    const savedUser = localStorage.getItem("taskflow_user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("taskflow_user");
        localStorage.removeItem("taskflow_token");
        setToken(null);
      }
    }
  }, [token]);

  // Save authenticated user and JWT token
  const login = (authData) => {
    if (!authData?.token || !authData?.email) {
      throw new Error("Invalid login response");
    }

    const userData = {
      userId: authData.userId,
      fullName: authData.fullName,
      email: authData.email,
      role: authData.role,
    };

    localStorage.setItem("taskflow_token", authData.token);
    localStorage.setItem("taskflow_user", JSON.stringify(userData));

    setToken(authData.token);
    setUser(userData);
  };

  // Clear user session
  const logout = () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access authentication
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
