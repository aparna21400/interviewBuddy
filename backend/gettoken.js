import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCzXysrXaTtk09oh4RkKaR6YDUWudOmKwE",
  authDomain: "interviewbuddy-6078e.firebaseapp.com",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const email = "test@gmail.com";
const password = "123456";

signInWithEmailAndPassword(auth, email, password)
  .then(res => res.user.getIdToken())
  .then(token => console.log(token))
  .catch(console.error);