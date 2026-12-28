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
import { api, onSessionExpired, setAccessToken, tryRefresh, type UserInfo } from "./api";
import { connectSocket, disconnectSocket, onSocketEvent } from "./socket";

interface AuthState {
  user: UserInfo | null;
  loading: boolean;
  login: (
    identifier: string,
    password: string,
    options?: { portal?: "user" | "admin"; twoFactorCode?: string },
  ) => Promise<UserInfo>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error("AuthProvider missing");
  },
  logout: async () => undefined,
  refreshUser: async () => undefined,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" }, { skipAuth: true });
    } catch {
      // abaikan — tetap bersihkan state lokal
    }
    setAccessToken(null);
    setUser(null);
    disconnectSocket();
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const refreshed = await tryRefresh();
        if (cancelled) return;
        setUser(refreshed);
        if (refreshed) connectSocket();
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () =>
      onSocketEvent("session:revoked", () => {
        setAccessToken(null);
        setUser(null);
        disconnectSocket();
      }),
    [],
  );

  useEffect(
    () =>
      onSessionExpired(() => {
        setUser(null);
        disconnectSocket();
      }),
    [],
  );

  const login = useCallback(async (
    identifier: string,
    password: string,
    options: { portal?: "user" | "admin"; twoFactorCode?: string } = {},
  ): Promise<UserInfo> => {
    const data = await api<{ user: UserInfo; accessToken: string }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ identifier, password, ...options }),
      },
      { skipAuth: true },
    );
    setAccessToken(data.accessToken);
    setUser(data.user);
    disconnectSocket();
    connectSocket();
    return data.user;
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await api<{ user: UserInfo }>("/me");
    setUser(me.user);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser }),
    [user, loading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
