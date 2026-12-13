import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAJJhlRssl780MTKpWtv5-DfOjVy0FSh11U",
  authDomain: "kasvora-271e1.firebaseapp.com",
  projectId: "kasvora-271e1",
  storageBucket: "kasvora-271e1.firebasestorage.app",
  messagingSenderId: "750569928417",
  appId: "1:750569928417:web:c9e3f39b13157c608de9a0"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

export { app, auth, provider, analytics, db };
