import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useNavigate } from "react-router-dom";
import "./auth.css";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Save user data to Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name: name,
        phone: phone,
        email: email,
        role: "customer",
        createdAt: new Date().toISOString()
      });

      // Sign out immediately so user must login manually
      await auth.signOut();

      alert("Account Created Successfully! Please sign in.");
      navigate("/signin");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSignup();
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">Tropiva</div>
        <h2 className="auth-title">Create Account</h2>

        <input
          className="auth-input"
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="auth-input"
          type="text"
          placeholder="Contact Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          className="auth-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="auth-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          className="auth-input"
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyDown={handleKeyPress}
        />

        <button className="auth-btn" onClick={handleSignup}>
          Signup
        </button>

        <p className="auth-link">
          Already have an account?{" "}
          <span
            style={{ cursor: "pointer", color: "#16a34a" }}
            onClick={() => navigate("/signin")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
