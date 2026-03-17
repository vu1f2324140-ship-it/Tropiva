import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../services/firebase";
import { AuthContext } from "../../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useContext(AuthContext);
  const [userRole, setUserRole] = useState(null);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (!user) {
        setCheckingRole(false);
        return;
      }

      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setUserRole(docSnap.data().role);
      }

      setCheckingRole(false);
    };

    fetchRole();
  }, [user]);

  // Wait until Firebase auth is ready
  if (loading) {
    return <div style={{ textAlign: "center" }}>Loading...</div>;
  }

  // If not logged in
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Wait until role is fetched
  if (checkingRole) {
    return <div style={{ textAlign: "center" }}>Checking permissions...</div>;
  }

  // If role does not match
  if (userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}
