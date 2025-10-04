import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import * as SecureStore from "expo-secure-store";

const PartyContext = createContext();

export const usePartyContext = () => {
  const context = useContext(PartyContext);
  if (!context) {
    throw new Error("usePartyContext must be used within a PartyProvider");
  }
  return context;
};

export default function PartyProvider({ children }) {
  const [user, setUser] = useState(null);
  const [currentParty, setCurrentParty] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check for stored auth on app start
  useEffect(() => {
    checkStoredAuth();
  }, []);

  const checkStoredAuth = async () => {
    try {
      const storedUser = await SecureStore.getItemAsync("party_user");
      const storedCredentials =
        await SecureStore.getItemAsync("party_credentials");

      if (storedUser && storedCredentials) {
        const userData = JSON.parse(storedUser);
        const { userId, pin } = JSON.parse(storedCredentials);

        // Verify credentials are still valid by attempting login
        const result = await attemptAutoLogin(userId, pin);
        if (result.success) {
          setUser(result.user);
        } else {
          // Clear invalid stored data
          await clearStoredAuth();
        }
      }
    } catch (error) {
      console.error("Error checking stored auth:", error);
      await clearStoredAuth();
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const attemptAutoLogin = async (userId, pin) => {
    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId), pin }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return { success: false, error: "Network error" };
    }
  };

  const storeAuth = async (userData, credentials) => {
    try {
      await SecureStore.setItemAsync("party_user", JSON.stringify(userData));
      await SecureStore.setItemAsync(
        "party_credentials",
        JSON.stringify(credentials),
      );
    } catch (error) {
      console.error("Error storing auth:", error);
    }
  };

  const clearStoredAuth = async () => {
    try {
      await SecureStore.deleteItemAsync("party_user");
      await SecureStore.deleteItemAsync("party_credentials");
    } catch (error) {
      console.error("Error clearing stored auth:", error);
    }
  };

  // User authentication functions
  const loginUser = useCallback(async (userId, pin) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: parseInt(userId), pin }),
      });

      const result = await response.json();

      if (result.success) {
        setUser(result.user);
        // Store credentials for auto-login
        await storeAuth(result.user, { userId: parseInt(userId), pin });
        return { success: true, user: result.user };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Network error" };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerUser = useCallback(async (userId, pin, displayName) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: parseInt(userId),
          pin,
          displayName,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setUser(result.user);
        // Store credentials for auto-login
        await storeAuth(result.user, { userId: parseInt(userId), pin });
        return { success: true, user: result.user };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, error: "Network error" };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logoutUser = useCallback(async () => {
    setUser(null);
    setCurrentParty(null);
    await clearStoredAuth();
  }, []);

  // Party functions
  const createParty = useCallback(async () => {
    if (!user) return { success: false, error: "User not logged in" };

    setIsLoading(true);
    try {
      const response = await fetch("/api/parties/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostUserId: user.user_id }),
      });

      const result = await response.json();

      if (result.success) {
        // Get full party details
        const partyResponse = await fetch(
          `/api/parties/${result.party.party_id}`,
        );
        const partyResult = await partyResponse.json();

        if (partyResult.success) {
          setCurrentParty(partyResult.party);
          return { success: true, party: partyResult.party };
        }

        return { success: true, party: result.party };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Create party error:", error);
      return { success: false, error: "Network error" };
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const joinParty = useCallback(
    async (joinCode) => {
      if (!user) return { success: false, error: "User not logged in" };

      setIsLoading(true);
      try {
        const response = await fetch("/api/parties/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.user_id,
            joinCode,
          }),
        });

        const result = await response.json();

        if (result.success) {
          setCurrentParty(result.party);
          return { success: true, party: result.party };
        } else {
          return { success: false, error: result.error };
        }
      } catch (error) {
        console.error("Join party error:", error);
        return { success: false, error: "Network error" };
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const leaveParty = useCallback(async () => {
    if (!user || !currentParty)
      return { success: false, error: "No active party" };

    setIsLoading(true);
    try {
      const response = await fetch(`/api/parties/${currentParty.party_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          action: "leave_party",
        }),
      });

      const result = await response.json();

      if (result.success) {
        setCurrentParty(null);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error("Leave party error:", error);
      return { success: false, error: "Network error" };
    } finally {
      setIsLoading(false);
    }
  }, [user, currentParty]);

  const refreshParty = useCallback(async () => {
    if (!currentParty) return;

    try {
      const response = await fetch(`/api/parties/${currentParty.party_id}`);
      const result = await response.json();

      if (result.success) {
        setCurrentParty(result.party);
      }
    } catch (error) {
      console.error("Refresh party error:", error);
    }
  }, [currentParty]);

  const value = {
    user,
    currentParty,
    isLoading,
    isCheckingAuth,
    loginUser,
    registerUser,
    logoutUser,
    createParty,
    joinParty,
    leaveParty,
    refreshParty,
  };

  return (
    <PartyContext.Provider value={value}>{children}</PartyContext.Provider>
  );
}
