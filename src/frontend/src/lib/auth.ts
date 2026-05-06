// Internet Identity Authentication Hook using id.ai
// Real implementation using @dfinity/auth-client

import { AuthClient } from "@dfinity/auth-client";

export type LoginStatus = "idle" | "initializing" | "logging-in" | "success" | "error";
export type AuthProvider = "internet-identity";

export interface AuthState {
  loginStatus: LoginStatus;
  login: () => Promise<void>;
  clear: () => Promise<void>;
}

let currentLoginStatus: LoginStatus = "idle";
let authCallbacks: ((status: LoginStatus) => void)[] = [];
let authClient: AuthClient | null = null;

function notifyStatusChange(status: LoginStatus) {
  currentLoginStatus = status;
  authCallbacks.forEach(cb => cb(status));
}

export function useInternetIdentity(): AuthState {
  const [loginStatus, setLoginStatus] = React.useState<LoginStatus>(currentLoginStatus);

  React.useEffect(() => {
    const callback = (status: LoginStatus) => setLoginStatus(status);
    authCallbacks.push(callback);
    return () => {
      authCallbacks = authCallbacks.filter(cb => cb !== callback);
    };
  }, []);

  const login = async () => {
    try {
      notifyStatusChange("initializing");

      // Initialize AuthClient for id.ai (Internet Identity)
      authClient = await AuthClient.create({
        idleOptions: {
          idleTimeout: 1000 * 60 * 30, // 30 minutes
          disableDefaultIdleCallback: true,
        },
      });

      notifyStatusChange("logging-in");

      // Check if already authenticated
      const isAuthenticated = await authClient.isAuthenticated();

      if (isAuthenticated) {
        const identity = authClient.getIdentity();
        const principal = identity.getPrincipal().toText();
        localStorage.setItem("cropwis_principal", principal);
        localStorage.setItem("cropwis_auth_provider", "internet-identity");
        notifyStatusChange("success");
        return;
      }

      // Initiate login with id.ai (Internet Identity)
      await authClient.login({
        identityProvider: import.meta.env.VITE_ICP_IDENTITY_PROVIDER || "https://identity.ic0.app",
        maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1000 * 1000 * 1000), // 7 days in nanoseconds
        onSuccess: async () => {
          const identity = authClient!.getIdentity();
          const principal = identity.getPrincipal().toText();
          localStorage.setItem("cropwis_principal", principal);
          localStorage.setItem("cropwis_auth_provider", "internet-identity");
          notifyStatusChange("success");
        },
        onError: (error) => {
          console.error("Internet Identity login failed:", error);
          notifyStatusChange("error");
        },
      });
    } catch (error) {
      console.error("Login failed:", error);
      notifyStatusChange("error");
    }
  };

  const clear = async () => {
    if (authClient) {
      await authClient.logout();
    }
    localStorage.removeItem("cropwis_principal");
    localStorage.removeItem("cropwis_auth_provider");
    localStorage.removeItem("cropwis_user_email");
    localStorage.removeItem("cropwis_user_name");
    notifyStatusChange("idle");
  };

  return {
    loginStatus,
    login,
    clear,
  };
}

// Import React for the hook
import React from "react";
