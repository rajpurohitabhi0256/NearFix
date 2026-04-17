/* ============================================================
   NEAR FIX - Firebase Configuration
   Replace the dummy values below with your actual Firebase
   project credentials from https://console.firebase.google.com
   ============================================================ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ── DUMMY FIREBASE CONFIG (Replace with your real credentials) ──
const firebaseConfig = {
  apiKey: "AIzaSyAjUwPaMIR-l0bY-SmeC70DoYj6biQRP-A",
  authDomain: "samio-8cd77.firebaseapp.com",
  projectId: "samio-8cd77",
  storageBucket: "samio-8cd77.firebasestorage.app",
  messagingSenderId: "673928876443",
  appId: "1:673928876443:web:8e21e1715ab04b0f30d13e",
  measurementId: "G-0P6DNY0Y92"
};

// ── Initialize Firebase ──
const app = initializeApp(firebaseConfig);

// ── Auth & Firestore exports ──
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
