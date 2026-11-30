"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  AUTH_EXPIRED_EVENT,
  apiRequest,
  clearTokens,
  getToken,
  storeTokens,
  type TokenPair,
} from "@/shared/lib/http";

export type AppModule = "accounting" | "hr";

export type AuthUser = {
  id: number | string;
  username: string;
  email: string;
  displayName: string;
  role: string;
  permissions: AppModule[];
};

export type AuthSession = {
  user: AuthUser;
  accessToken: string | null;
  expiresAt: string | null;
};

type AuthContextValue = {
  session: AuthSession | null;
  isLoading: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserProfile = useCallback(async (accessToken: string): Promise<AuthSession> => {
    const user = await apiRequest<AuthUser>("/auth/me/");
    return {
      user: {
        ...user,
        displayName: user.displayName || user.username,
        role: user.role || "Administrador SoftMoney",
        permissions: user.permissions?.length ? user.permissions : ["accounting", "hr"],
      },
      accessToken,
      expiresAt: null,
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function restore() {
      const access = getToken("access");
      const refresh = getToken("refresh");
      if (!access && !refresh) {
        if (active) setIsLoading(false);
        return;
      }
      try {
        const restored = await loadUserProfile(access ?? "");
        if (active) setSession(restored);
      } catch {
        clearTokens();
        if (active) setSession(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void restore();

    const onExpired = () => {
      clearTokens();
      setSession(null);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => {
      active = false;
      window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    };
  }, [loadUserProfile]);

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      const normalizedIdentifier = identifier.trim();
      if (!normalizedIdentifier || !password.trim()) {
        throw new Error("Ingresa tu usuario o correo y contraseña para continuar.");
      }

      const tokens = await apiRequest<TokenPair>("/auth/login/", {
        method: "POST",
        skipAuth: true,
        body: {
          username: normalizedIdentifier,
          password,
        },
      });
      storeTokens(tokens);
      const nextSession = await loadUserProfile(tokens.access);
      setSession(nextSession);
    },
    [loadUserProfile],
  );

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const normalizedUsername = username.trim();
      const normalizedEmail = email.trim();
      if (!normalizedUsername || !normalizedEmail || !password.trim()) {
        throw new Error("Completa todos los campos para crear tu cuenta.");
      }

      await apiRequest("/auth/register/", {
        method: "POST",
        skipAuth: true,
        body: {
          username: normalizedUsername,
          email: normalizedEmail,
          password,
        },
      });
      await signIn(normalizedUsername, password);
    },
    [signIn],
  );

  const signOut = useCallback(() => {
    clearTokens();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, isLoading, signIn, register, signOut }),
    [session, isLoading, signIn, register, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider.");
  return context;
}
