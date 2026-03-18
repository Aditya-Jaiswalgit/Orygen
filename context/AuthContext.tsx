import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";

import { auth, db } from "@/config/firebase";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

WebBrowser.maybeCompleteAuthSession();

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  googleLoading: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Google Sign-In configuration
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: "YOUR_IOS_CLIENT_ID", // Replace with your iOS client ID
    androidClientId:
      "852838412885-pgiu120tn0o83udlnmp45lccsat5bdc9.apps.googleusercontent.com", // Replace with your Android client ID
    webClientId: "852838412885", // Your Firebase Web Client ID
  });

  // Listen to auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Handle Google Sign-In response
  useEffect(() => {
    const handleGoogleResponse = async () => {
      if (response?.type === "success") {
        setGoogleLoading(true);
        try {
          const { id_token } = response.params;
          const credential = GoogleAuthProvider.credential(id_token);
          const userCredential = await signInWithCredential(auth, credential);

          // Check if user exists in Firestore
          const userRef = doc(db, "users", userCredential.user.uid);
          const userSnap = await getDoc(userRef);

          if (!userSnap.exists()) {
            // Create new user document if it doesn't exist
            await setDoc(userRef, {
              uid: userCredential.user.uid,
              name: userCredential.user.displayName || "User",
              email: userCredential.user.email,
              photoURL: userCredential.user.photoURL,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error: any) {
          console.error("Google Sign-In Error:", error);
          throw new Error(error.message);
        } finally {
          setGoogleLoading(false);
        }
      }
    };

    handleGoogleResponse();
  }, [response]);

  // Register user with email/password
  const signUp = async (
    email: string,
    password: string,
    name: string,
  ): Promise<void> => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    const newUser = userCredential.user;

    await setDoc(doc(db, "users", newUser.uid), {
      uid: newUser.uid,
      name,
      email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  // Login with email/password
  const signIn = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  // Logout
  const logout = async (): Promise<void> => {
    await signOut(auth);
  };

  // Sign in with Google
  const signInWithGoogle = async (): Promise<void> => {
    try {
      setGoogleLoading(true);
      await promptAsync();
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      throw new Error(error.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    logout,
    signInWithGoogle,
    googleLoading,
  };

  if (loading) return null;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
