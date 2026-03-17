import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../services/firebase";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    let unsubscribeWishlist = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            setUserData(null);
          }

          unsubscribeWishlist = onSnapshot(doc(db, "wishlists", user.uid), (snap) => {
            if (snap.exists()) {
              setWishlist(snap.data().items || []);
            } else {
              setWishlist([]);
            }
          });

        } catch (error) {
          console.error("Error fetching user data:", error);
          setUserData(null);
          setWishlist([]);
        }
      } else {
        setUserData(null);
        setWishlist([]);
        if (unsubscribeWishlist) unsubscribeWishlist();
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeWishlist) unsubscribeWishlist();
    };
  }, []);

  const value = {
    currentUser,
    userData,
    loading,
    wishlist
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
