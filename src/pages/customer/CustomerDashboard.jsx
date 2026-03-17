import { useState, useEffect } from "react";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../services/firebase";
import { useNavigate } from "react-router-dom";

import {
doc,
getDoc,
setDoc
} from "firebase/firestore";

import "./customer.css";
import "./customerPro.css";

import Products from "./Products";
import Cart from "./Cart";
import Wishlist from "./Wishlist";
import MyOrders from "./MyOrders";
import Profile from "./Profile";

export default function CustomerDashboard(){

const navigate = useNavigate();

const [activePage,setActivePage] = useState("home");

const [cart,setCart] = useState([]);
const [wishlist,setWishlist] = useState([]);

const [userName,setUserName] = useState("");
const [uid,setUid] = useState(null);


/* AUTH LISTENER */

useEffect(()=>{

const unsubscribe = onAuthStateChanged(auth, async (user)=>{

if(!user){
navigate("/login");
return;
}

const userId = user.uid;

setUid(userId);


/* LOAD PROFILE */

const userRef = doc(db,"users",userId);
const userSnap = await getDoc(userRef);

if(userSnap.exists()){
setUserName(userSnap.data().name || "User");
}


/* LOAD CART */

const cartRef = doc(db,"carts",userId);
const cartSnap = await getDoc(cartRef);

if(cartSnap.exists()){
setCart(cartSnap.data().items || []);
}else{
await setDoc(cartRef,{items:[]});
}


/* LOAD WISHLIST */

const wishRef = doc(db,"wishlists",userId);
const wishSnap = await getDoc(wishRef);

if(wishSnap.exists()){
setWishlist(wishSnap.data().items || []);
}else{
await setDoc(wishRef,{items:[]});
}

});

return ()=>unsubscribe();

},[]);



/* SAVE CART */

useEffect(()=>{

if(!uid) return;

const saveCart = async ()=>{

await setDoc(
doc(db,"carts",uid),
{ items: cart },
{ merge:true }
);

};

saveCart();

},[cart,uid]);



/* SAVE WISHLIST */

useEffect(()=>{

if(!uid) return;

const saveWishlist = async ()=>{

await setDoc(
doc(db,"wishlists",uid),
{ items: wishlist },
{ merge:true }
);

};

saveWishlist();

},[wishlist,uid]);



/* ADD TO CART */

const addToCart = (product)=>{

const existing = cart.find(
item =>
item.productId === product.productId &&
item.quantity === product.quantity
);

if(existing){

const updated = cart.map(item =>
item.productId === product.productId &&
item.quantity === product.quantity
? {...item,count:item.count+1}
: item
);

setCart(updated);

}else{

setCart([
...cart,
{...product,count:1}
]);

}

};



/* ADD TO WISHLIST */

const addToWishlist = (product)=>{

const exists = wishlist.find(
item =>
item.productId === product.productId &&
item.quantity === product.quantity
);

if(exists){
alert("Already in wishlist ❤️");
return;
}

setWishlist([...wishlist,product]);

};



/* LOGOUT */

const handleLogout = async ()=>{

await signOut(auth);
navigate("/login");

};



return(

<div className="dashboard-container">

{/* SIDEBAR */}

<div className="sidebar">

<div>

<div className="logo">Tropiva</div>

<nav>

<p
className={`menu-item ${activePage==="home"?"active":""}`}
onClick={()=>setActivePage("home")}
>
🏠 Home
</p>

<p
className={`menu-item ${activePage==="products"?"active":""}`}
onClick={()=>setActivePage("products")}
>
🛒 Products
</p>

<p
className={`menu-item ${activePage==="cart"?"active":""}`}
onClick={()=>setActivePage("cart")}
>
🛍 Cart
</p>

<p
className={`menu-item ${activePage==="orders"?"active":""}`}
onClick={()=>setActivePage("orders")}
>
📦 My Orders
</p>

<p
className={`menu-item ${activePage==="wishlist"?"active":""}`}
onClick={()=>setActivePage("wishlist")}
>
❤️ Wishlist
</p>

<p
className={`menu-item ${activePage==="profile"?"active":""}`}
onClick={()=>setActivePage("profile")}
>
👤 Profile
</p>

</nav>

</div>

<button className="logout-btn" onClick={handleLogout}>
Logout
</button>

</div>



{/* MAIN */}

<div className="main-content">

<div className="topbar">

<input
className="search-input"
placeholder="Search fruits..."
/>

<div className="top-actions">

<div className="cart-icon">
🛒
<span className="cart-count">{cart.length}</span>
</div>

<div>{userName}</div>

</div>

</div>



<div className="page-content">

{activePage==="products" && (
<Products
addToCart={addToCart}
addToWishlist={addToWishlist}
/>
)}

{activePage==="cart" && (
<Cart
cart={cart}
setCart={setCart}
/>
)}

{activePage==="wishlist" && (
<Wishlist
wishlist={wishlist}
setWishlist={setWishlist}
addToCart={addToCart}
/>
)}

{activePage==="orders" && (
<MyOrders/>
)}

{activePage==="profile" && (
<Profile/>
)}

</div>

</div>

</div>

);

}
