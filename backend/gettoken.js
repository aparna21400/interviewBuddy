import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

// Your firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCzXysrXaTtk09oh4RkKaR6YDUWudOmKwE",
  authDomain: "interviewbuddy-6078e.firebaseapp.com",
  projectId: "interviewbuddy-6078e",
  appId: "1:881348111995:web:9bf289cce00a104452bcde"
};

// initialize firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function getToken() {
  try {

    const email = "alpha@gmail.com";
    const password = "alpha123";

    // login user
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    // get firebase token
    const token = await userCredential.user.getIdToken();

    console.log("\n Firebase Token:\n");
    console.log(token);

  } catch (error) {
    console.error("Error getting token:", error.message);
  }
}

getToken();