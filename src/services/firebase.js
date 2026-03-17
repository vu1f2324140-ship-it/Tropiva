import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAeuU2caAqRDf-S73EnXLYGE2hjMT5423g",
  authDomain: "tropiva-37ba0.firebaseapp.com",
  projectId: "tropiva-37ba0",
  storageBucket: "tropiva-37ba0.firebasestorage.app",
  messagingSenderId: "1019348466990",
  appId: "1:1019348466990:web:cbf225dfc62c6ffdf7cebf"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);