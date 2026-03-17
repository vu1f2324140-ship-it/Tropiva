import { useState, useEffect } from "react";
import { auth, db } from "../../services/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useAuth } from "../../contexts/AuthContext";

export default function Profile(){

  const { currentUser: user, userData } = useAuth();
  
  const [editing,setEditing] = useState(true);

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");

  const [addressLine,setAddressLine] = useState("");
  const [city,setCity] = useState("");
  const [state,setState] = useState("");
  const [pincode,setPincode] = useState("");

  /* LOAD PROFILE */

  useEffect(()=>{
    if(userData) {
      setName(userData.name || "");
      setEmail(userData.email || "");
      setPhone(userData.phone || "");
      
      setAddressLine(userData.addressLine || "");
      setCity(userData.city || "");
      setState(userData.state || "");
      setPincode(userData.pincode || "");
      
      setEditing(false);
    }
  },[userData]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  /* SAVE PROFILE */

  const handleSave = async ()=>{

const data = {
name,
email,
phone,
addressLine,
city,
state,
pincode
};

await setDoc(doc(db,"users",user.uid),data);

setEditing(false);

alert("Profile Updated");

};


return(

<div className="profile-container">

<h2>My Profile</h2>

{editing ? (

<div className="profile-card">

<label>Name</label>
<input value={name} onChange={(e)=>setName(e.target.value)}/>

<label>Email</label>
<input value={email} onChange={(e)=>setEmail(e.target.value)}/>

<label>Phone</label>
<input value={phone} onChange={(e)=>setPhone(e.target.value)}/>

<h3>Address</h3>

<label>Address Line</label>
<input value={addressLine} onChange={(e)=>setAddressLine(e.target.value)}/>

<label>City</label>
<input value={city} onChange={(e)=>setCity(e.target.value)}/>

<label>State</label>
<input value={state} onChange={(e)=>setState(e.target.value)}/>

<label>Pin Code</label>
<input value={pincode} onChange={(e)=>setPincode(e.target.value)}/>

<button onClick={handleSave}>
Save Profile
</button>

</div>

) : (

<div className="profile-card">

<p><b>Name:</b> {name}</p>
<p><b>Email:</b> {email}</p>
<p><b>Phone:</b> {phone}</p>

<p><b>Address:</b></p>

<p>
{addressLine}<br/>
{city}, {state} - {pincode}
</p>

<div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
<button onClick={()=>setEditing(true)}>
Edit Profile
</button>

<button onClick={handleLogout} style={{backgroundColor: '#e74c3c'}}>
Logout
</button>
</div>

</div>

)}

</div>

);
}
