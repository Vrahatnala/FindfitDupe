import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAkh4-3Jop-10V1mlatyyYmpC34Yv77b2A",
  authDomain: "findfit-fb5c7.firebaseapp.com",
  projectId: "findfit-fb5c7",
  storageBucket: "findfit-fb5c7.firebasestorage.app",
  messagingSenderId: "590536214615",
  appId: "1:590536214615:web:aca0392a0da738f8477b12"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };