import { collection, addDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";
import { useEffect } from "react";

export default function Cart({ cart, setCart }) {

const total = cart.reduce((sum,item)=>
sum + item.price * item.count
,0);


/* SAVE CART TO FIRESTORE */

useEffect(()=>{

const saveCart = async ()=>{

if(!auth.currentUser) return;

await setDoc(
doc(db,"carts",auth.currentUser.uid),
{
userId:auth.currentUser.uid,
items:cart
}
);

};

saveCart();

},[cart]);



const placeOrder = async ()=>{

const user = auth.currentUser;

if(!user){
alert("Please login");
return;
}


/* GET USER PROFILE */

const userRef = doc(db,"users",user.uid);

const snap = await getDoc(userRef);

if(!snap.exists()){
alert("Please complete profile first");
return;
}

const profile = snap.data();


/* CREATE ORDER */

await addDoc(collection(db,"orders"),{

userId:user.uid,

name:profile.name,
phone:profile.phone,

addressLine:profile.addressLine,
city:profile.city,
state:profile.state,
pincode:profile.pincode,

items:cart,

total:total,

status:"Pending",

createdAt:new Date()

});

alert("Order placed successfully");

setCart([]);

};



return(

<div>

<h2>Cart</h2>

{cart.length===0 && <p>Your cart is empty</p>}

{cart.map((item,index)=>(

<div key={index} className="cart-item">

<img
src={item.image}
style={{
width:"60px",
height:"60px",
objectFit:"cover",
borderRadius:"6px"
}}
/>

<div>

<h4>{item.name}</h4>

<p>{item.quantity}</p>

<p>₹{item.price}</p>

</div>

</div>

))}

<h3>Total: ₹{total}</h3>

<button
className="primary-btn"
onClick={placeOrder}
>
Checkout
</button>

</div>

);

}
