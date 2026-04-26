import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBz3JDtXWBcER8io-u7tJ5LTZ1nbzvlx3A",
  authDomain: "sketch-calculetor.firebaseapp.com",
  projectId: "sketch-calculetor",
  storageBucket: "sketch-calculetor.firebasestorage.app",
  messagingSenderId: "1014300487273",
  appId: "1:1014300487273:web:5041c9387ff0d6ed31bcf8"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Keep signIn logic simple
export const initAuth = async () => {
    try {
        await signInAnonymously(auth);
    } catch (e) {
        console.error("Firebase Auth Error", e);
    }
};
