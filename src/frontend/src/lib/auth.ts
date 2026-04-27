// Custom Internet Identity Authentication Hook
// Replaces @caffeineai/core-infrastructure with a simple implementation

export type LoginStatus = "idle" | "initializing" | "logging-in" | "success" | "error";

export interface AuthState {
  loginStatus: LoginStatus;
  login: () => Promise<void>;
  clear: () => void;
}

let currentLoginStatus: LoginStatus = "idle";
let authCallbacks: ((status: LoginStatus) => void)[] = [];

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
      
      // Simulate login process
      await new Promise(resolve => setTimeout(resolve, 500));
      notifyStatusChange("logging-in");
      
      // Generate a mock principal ID
      const mockPrincipal = generateMockPrincipal();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      notifyStatusChange("success");
      
      // Store the principal in localStorage
      localStorage.setItem("cropwis_principal", mockPrincipal);
    } catch (error) {
      console.error("Login failed:", error);
      notifyStatusChange("error");
    }
  };

  const clear = () => {
    localStorage.removeItem("cropwis_principal");
    notifyStatusChange("idle");
  };

  return {
    loginStatus,
    login,
    clear,
  };
}

function generateMockPrincipal(): string {
  // Generate a mock principal ID (similar to ICP principal format)
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 63; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Import React for the hook
import React from "react";
