import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth,GoogleAuthProvider,OAuthProvider,signInWithPopup,signInWithPhoneNumber,PhoneAuthProvider,RecaptchaVerifier } from "firebase/auth";
import { getStorage} from "firebase/storage"; 
/*const firebaseConfig={
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};*/
const firebaseConfig = {
  apiKey: "AIzaSyABbGvmvzt1_LlRwkQT5hlJigmjnRF74aE",
  authDomain: "solara-112d8.firebaseapp.com",
  projectId: "solara-112d8",
  storageBucket: "solara-112d8.firebasestorage.app",
  messagingSenderId: "166037272267",
  appId: "1:166037272267:web:0152feee08929004560d4e"
};
const app = initializeApp(firebaseConfig);
const auth=getAuth(app);
const dbase=getFirestore(app);
const storage = getStorage(app);
const googleProvider=new GoogleAuthProvider();
const appleProvider=new OAuthProvider("apple.com");
export{dbase,auth,googleProvider,appleProvider,storage,signInWithPopup,signInWithPhoneNumber,PhoneAuthProvider};