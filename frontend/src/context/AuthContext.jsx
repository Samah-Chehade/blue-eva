// AuthContext.jsx - shares "who is logged in" with every page (useContext).
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Read the saved user when the app starts (so a refresh keeps you logged in).
function loadUser() {
  try {
    const savedText = localStorage.getItem("eva-user");
    if (savedText === null || localStorage.getItem("eva-token") === null) {
      return null;
    }
    return JSON.parse(savedText);
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadUser());

  // Called after a successful login or signup
  function login(userData, token) {
    localStorage.setItem("eva-token", token);
    localStorage.setItem("eva-user", JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem("eva-token");
    localStorage.removeItem("eva-user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Small helper so pages can write:  const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
