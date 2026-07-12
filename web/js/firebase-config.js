// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCB_iwYPVQEoYUrEvMAMourULDMWJ5keuc",
  authDomain: "marytierra-7fe4d.firebaseapp.com",
  projectId: "marytierra-7fe4d",
  storageBucket: "marytierra-7fe4d.firebasestorage.app",
  messagingSenderId: "1036246817050",
  appId: "1:1036246817050:web:ee7acff7965193e03074a3",
  measurementId: "G-KT9TYGLYJ3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const realtimeDb = getDatabase(app);
