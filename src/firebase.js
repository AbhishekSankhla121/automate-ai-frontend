// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
console.log(
  "Firebase API Key loaded:",
  Boolean(import.meta.env.VITE_FIREBASE_API_KEY)
);
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "fasalbazar-c1266.firebaseapp.com",
  projectId: "fasalbazar-c1266",
  storageBucket: "fasalbazar-c1266.firebasestorage.app",
  messagingSenderId: "75554812554",
  appId: "1:75554812554:web:00530f6497c9a779baf373",
  measurementId: "G-SRWCL4EGB1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()