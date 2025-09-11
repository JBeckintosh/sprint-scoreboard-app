// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "{{ API_SECRETS_KEY }}",
  authDomain: "sprint-scoreboard-db.firebaseapp.com",
  projectId: "sprint-scoreboard-db",
  storageBucket: "sprint-scoreboard-db.firebasestorage.app",
  messagingSenderId: "232014440683",
  appId: "1:232014440683:web:846aa094f94377ae44b6ae"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
