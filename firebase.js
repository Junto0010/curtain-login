import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth }       from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey:            "AIzaSyC2w9V2CYbSqu80DnlQD4zl82DWnYhXkSU",
  authDomain:        "curtain-logic.firebaseapp.com",
  projectId:         "curtain-logic",
  storageBucket:     "curtain-logic.firebasestorage.app",
  messagingSenderId: "929250545207",
  appId:             "1:929250545207:web:5e3073b07c844654b0b9b2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);