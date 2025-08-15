import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { initializeFirestore } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "${{ secrets.API_KEY }}",
    authDomain: "sprint-scoreboard-db.firebaseapp.com",
    projectId: "sprint-scoreboard-db",
    storageBucket: "sprint-scoreboard-db.firebasestorage.app",
    messagingSenderId: "232014440683",
    appId: "1:232014440683:web:846aa094f94377ae44b6ae"
  };

const app = initializeApp(firebaseConfig);
// Using long polling helps avoid proxy/firewall issues that can look like CORS
const db = initializeFirestore(app, {
	experimentalForceLongPolling: true,
	useFetchStreams: false
});

window.firebaseApp = app;
window.firestoreDb = db;