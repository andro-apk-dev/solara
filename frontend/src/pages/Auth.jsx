import React, { useState } from "react";
import './Auth.css';
import { getStorage,ref,uploadBytes,getDownloadURL } from "firebase/storage";
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signInWithPopup, updateProfile } from "firebase/auth";
import { appleProvider, googleProvider, auth, dbase } from "../firebaseConfig";
import { collection, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { useLocation, useNavigate } from "react-router-dom";
import sendEmail from "../utils/sendEmail";

const generatePasscode = () => Math.floor(100000 + Math.random() * 900000).toString();

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('login');
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const[showConfirmPassword,setShowConfirmPassword]=useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (activeTab === "signup") {
        if (formData.password !== formData.confirmPassword) {
          alert("Passwords do not match!");
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        const passcode = generatePasscode();
        const expiryTime = new Date();
        expiryTime.setMinutes(expiryTime.getMinutes() + 10);
        await setDoc(doc(dbase, "users", user.uid), {
          uid: user.uid,
          username: formData.fullname,
          email: formData.email,
          passcode,
          passcodeExpiry: expiryTime,
          createdAt: serverTimestamp()
        });
        await sendEmail(formData.email, formData.fullname, passcode);
        alert("A passcode has been sent to your email. Please check your inbox.");
        setFormData({fullname: "", email: "", password: "", confirmPassword: ""});
        navigate(`/verify-passcode/${user.uid}`);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        const userDoc = await getDoc(doc(dbase, "users", user.uid));
        if (!userDoc.exists()) {
          alert("User not found in database!");
          setLoading(false);
          return;
        }
        alert("Login successful");
        const previousPage = location.state?.form || "/";
        navigate(previousPage);
      }
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  const socialLogin = async (provider, type) => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userRef = doc(dbase, "users", user.uid);
      if (activeTab === "signup") {
        const passcode = generatePasscode();
        const expiryTime = new Date();
        expiryTime.setMinutes(expiryTime.getMinutes() + 10);
        await setDoc(userRef, {
          uid: user.uid,
          username: user.displayName || "User",
          email: user.email,
          passcode,
          passcodeExpiry: expiryTime,
          createdAt: serverTimestamp()
        }, {merge: true});
        await sendEmail(user.email, user.displayName, passcode);
        alert("A passcode has been sent to your email. Please check your inbox.");
        navigate(`/verify-passcode/${user.uid}`);
      } else {
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          alert("User not found in database!");
          setLoading(false);
          return;
        }
        const previousPage = location.state?.form || "/";
        navigate(previousPage);
      }
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      {loading && <div className="loading-dialog">Loading...</div>}
      <h2>Login or Create</h2>
      <div className="auth-box">
        <div className="tabs">
          <button className={`tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>Sign In</button>
          <button className={`tab ${activeTab === 'signup' ? 'active' : ''}`} onClick={() => setActiveTab('signup')}>Sign Up</button>
        </div>

        <div className="form-container">
          <form className="auth-form" onSubmit={handleSubmit}>
            {activeTab === "signup" && (
              <div className="input-group">
                <input type="text" name="fullname" value={formData.fullname} onChange={handleChange} required />
                <label>Full Name</label>
              </div>
            )}
            <div className="input-group">
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
              <label>Email / Mobile No.</label>
            </div>
            <div className="input-group">
              <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} required />
              <label>Password</label>
              <div className="show-password-container">
              <input type="checkbox" id={showPassword} checked={showPassword} onChange={() => setShowPassword(!showPassword)} />Show
              <label htmlFor="showPassword" className="show-text"></label>
            </div>
            </div>
            {activeTab === "signup" && (
              <div className="input-group ">
                <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
                <label>Confirm Password</label>
                <div className="show-password-container">
                <input type="checkbox" id={showConfirmPassword} checked={showConfirmPassword} onChange={() => setShowConfirmPassword(!showConfirmPassword)} /> Show
                <label htmlFor="showConfirmPassword" className="show-text"></label>
              </div>
              </div>
            )}
            <button type="submit" className="auth-button">{activeTab === "login" ? "Sign In" : "Sign Up"}</button>
          </form>

          <div className="social-login">
            <button onClick={() => socialLogin(googleProvider)} className="google-btn">Continue with Google</button>
            <button onClick={() => socialLogin(appleProvider)} className="apple-btn">Continue with Apple</button>
            <button onClick={() => socialLogin(googleProvider)} className="telegram-btn">Continue with Telegram</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
