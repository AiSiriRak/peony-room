import { useEffect, useState } from "react";

import {
  login as loginApi,
  register as registerApi,
  logout as logoutApi,
  getMe,
} from "../api/authApi";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      const token = localStorage.getItem("token");
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const userData = await getMe();
        if (isMounted) setUser(userData);
      } catch (error) {
        console.error("Session expired or invalid:", error);
        localStorage.removeItem("token");
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const data = await loginApi(email, password);
    const userData = await getMe();
    setUser(userData);
    return data;
  };

  const register = async (formData) => {
    const data = await registerApi(formData);
    const userData = await getMe();
    setUser(userData);
    return data;
  };

  const logout = async () => {
    await logoutApi();
    setUser(null);
  };

  const refreshUser = async () => {
    const userData = await getMe();
    setUser(userData);
    return userData;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
