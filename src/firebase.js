import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyABV663-NB2VZZpvbv3PhmP4StxwbPRzQ8",
  authDomain: "antares-chaves.firebaseapp.com",
  projectId: "antares-chaves",
  storageBucket: "antares-chaves.firebasestorage.app",
  messagingSenderId: "474608351183",
  appId: "1:474608351183:web:773e3f57d782acdfb6c4ba"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);