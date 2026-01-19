import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA80OVcHbhu-9OCWkHJQWqtOUUss3ffrnk",
  authDomain: "tracex-fdec4.firebaseapp.com",
  projectId: "tracex-fdec4",
  storageBucket: "tracex-fdec4.firebasestorage.app",
  messagingSenderId: "70393837528",
  appId: "1:70393837528:web:46b3c3969b4d0d6b48a4ad",
  measurementId: "G-K83P28Q2ZX"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);