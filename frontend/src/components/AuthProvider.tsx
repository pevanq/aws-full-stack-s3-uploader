import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { getCurrentSession, getCurrentUserEmail, signOut as cognitoSignOut } from "../lib/auth";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userEmail: string | null;
  refreshAuth: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  userEmail: null,
  refreshAuth: async () => {},
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const refreshAuth = useCallback(async () => {
    try {
      const session = await getCurrentSession();
      if (session && session.isValid()) {
        setIsAuthenticated(true);
        const email = await getCurrentUserEmail();
        setUserEmail(email);
      } else {
        setIsAuthenticated(false);
        setUserEmail(null);
      }
    } catch {
      setIsAuthenticated(false);
      setUserEmail(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(() => {
    cognitoSignOut();
    setIsAuthenticated(false);
    setUserEmail(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, userEmail, refreshAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
