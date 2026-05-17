import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/src/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, setDoc, serverTimestamp, onSnapshot, getDoc } from "firebase/firestore";

import { handleFirestoreError, OperationType } from "@/src/lib/firebaseUtils";

interface AuthContextType {
  user: User | null;
  userData: any | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, userData: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeFirestore: any = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // Sync user basics
        const userRef = doc(db, "users", user.uid);
        try {
          const userDoc = await getDoc(userRef);
          
          if (!userDoc.exists()) {
            // Initial create payload
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || "User",
              photoURL: user.photoURL || "",
              createdAt: serverTimestamp(),
              lastLogin: serverTimestamp(),
              isPremium: false,
              isVerified: false,
              dailyMessageCount: 0,
              totalChats: 0
            });
          } else {
            // Standard login update - only touch allowed fields
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              lastLogin: serverTimestamp(),
              updatedAt: serverTimestamp()
            }, { merge: true });
          }
        } catch (e) {
          console.error("Firestore sync error:", e);
        }

        // Listen for real-time user data updates (isPremium, isVerified, etc)
        unsubscribeFirestore = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
            setUserData(doc.data());
          }
        }, (err) => {
          console.error("User data fetch error:", err);
        });
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeFirestore) unsubscribeFirestore();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
