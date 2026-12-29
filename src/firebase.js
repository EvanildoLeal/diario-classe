import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUC3Aks6fnvZWCOqfzt-r_U-5unve9VLA",
  authDomain: "diario-classe-ive.firebaseapp.com",
  projectId: "diario-classe-ive",
  storageBucket: "diario-classe-ive.firebasestorage.app",
  messagingSenderId: "729605037245",
  appId: "1:729605037245:web:fee17937f8f5e86f7b6bd4"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);