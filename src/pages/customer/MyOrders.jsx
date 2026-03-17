import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, auth } from "../../services/firebase";

export default function MyOrders(){

const [orders,setOrders] = useState([]);

const fetchOrders = async () => {

const snapshot = await getDocs(collection(db,"orders"));

const list = snapshot.docs
.map(doc => ({
id:doc.id,
...doc.data()
}))
.filter(order => order.userId === auth.currentUser.uid);

setOrders(list);

};

useEffect(()=>{
fetchOrders();
},[]);


return(

<div>

<h2 style={{marginBottom:"20px"}}>My Orders</h2>

{orders.length===0 && (
<p>No orders yet</p>
)}

{orders.map(order => (

<div
key={order.id}
style={{
background:"white",
padding:"20px",
borderRadius:"10px",
marginBottom:"15px",
boxShadow:"0 4px 10px rgba(0,0,0,0.05)"
}}
>

<h4>Order ID: {order.id}</h4>

<p>Status: {order.status}</p>

<hr style={{margin:"10px 0"}} />

{order.items.map((item,index)=>(
<p key={index}>
{item.name} ({item.quantity}) × {item.count}
</p>
))}

<h3 style={{marginTop:"10px"}}>
Total: ₹{order.total}
</h3>

</div>

))}

</div>

);

}
