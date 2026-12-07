import { useEffect, useState } from "react";
import {
  loginWithEmail,
  logoutUser,
  registerWithEmail,
  subscribeToAuthState,
  updateUserDisplayName,
} from "../firebase/authService";
import { AuthContext } from "./authContextObject";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = async (email, password, displayName) => {
    const user = await registerWithEmail(email, password, displayName);
    setCurrentUser({ ...user });
    return user;
  };

  const login = (email, password) => {
    return loginWithEmail(email, password);
  };

  const logout = () => {
    return logoutUser();
  };

  const updateName = async (newName) => {
    const updatedUser = await updateUserDisplayName(newName);
    setCurrentUser({ ...updatedUser });
    return updatedUser;
  };

  const value = {
    currentUser,
    loading,
    signup,
    login,
    logout,
    updateName,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
