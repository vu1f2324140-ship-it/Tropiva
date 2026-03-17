import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useNavigate } from "react-router-dom";
import "./auth.css";

export default function Login({ isAdminLogin = false }) {

  const navigate = useNavigate();

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  // LOGIN FUNCTION
  const handleLogin = async () => {

    try{

      const userCredential = await signInWithEmailAndPassword(auth,email,password);

      const user = userCredential.user;

      console.log("UID:",user.uid);

      const userRef = doc(db,"users",user.uid);

      const userSnap = await getDoc(userRef);

      if(userSnap.exists()){

        const role = userSnap.data().role;

        console.log("Role:",role);

        if(role === "admin"){
          alert("Admin login successful. Welcome!");
          navigate("/admin/dashboard");
        }else{
          if (isAdminLogin) {
            alert("Access denied. You do not have admin privileges.");
            auth.signOut();
            return;
          }
          alert("Login successful. Welcome back!");
          navigate("/home");
        }

      }else{
        if (isAdminLogin) {
          alert("Access denied.");
          auth.signOut();
          return;
        }
        console.log("User not found in firestore");
        alert("Login successful. Welcome back!");
        navigate("/home");

      }

    }
    catch(error){

      console.error(error);
      alert(error.message);

    }

  };



  // ENTER KEY LOGIN
  const handleKeyPress = (e) => {

    if(e.key === "Enter"){
      handleLogin();
    }

  };



  return (

    <div className="auth-container">

      <div className="auth-card">

        <div className="auth-logo">Tropiva</div>

        <h2 className="auth-title">{isAdminLogin ? "Admin Login" : "Welcome Back"}</h2>


        <input
          className="auth-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          onKeyDown={handleKeyPress}
        />


        <input
          className="auth-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          onKeyDown={handleKeyPress}
        />


        <button
          className="auth-btn"
          onClick={handleLogin}
        >
          Login
        </button>


        {!isAdminLogin && (
          <p className="auth-link">
            Don't have an account?{" "}
            <span
              style={{cursor:"pointer",color:"#16a34a"}}
              onClick={()=>navigate("/signup")}
            >
              Signup
            </span>
          </p>
        )}

      </div>

    </div>

  );

}
