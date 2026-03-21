import { initializeApp, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCzXysrXaTtk09oh4RkKaR6YDUWudOmKwE",
    authDomain: "interviewbuddy-6078e.firebaseapp.com",
    projectId: "interviewbuddy-6078e",
    storageBucket: "interviewbuddy-6078e.firebasestorage.app",
    messagingSenderId: "881348111995",
    appId: "1:881348111995:web:9bf289cce00a104452bcde",
    measurementId: "G-5BJ8Z3V2GZ"
};

// Initialize Firebase only once
let app;
try {
    app = getApp();
} catch (error) {
    // App doesn't exist yet, initialize it
    app = initializeApp(firebaseConfig);
}

export const auth = getAuth(app);