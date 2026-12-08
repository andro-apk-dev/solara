import React, { useState, useEffect } from "react";
import "./SettingPages.css";
import Header from "../components/Header";
import { dbase, auth } from "../firebaseConfig"; // make sure auth and db are exported
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const SettingsPage = () => {
  const navigate=useNavigate();
  const [userId, setUserId] = useState(null);
  const [preferences, setPreferences] = useState({
    email: "",
    language: "English",
    theme: "Light",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [existingPassword, setExistingPassword] = useState(null); // null = not loaded yet
  const [loading, setLoading] = useState(true);

  // Track user login state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        const userRef = doc(dbase, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          setPreferences({
            email: user.email || data.email || "",
            language: data.language || "English",
            theme: data.theme || "Light",
          });
          setExistingPassword(data.password || ""); // fetch saved password
        } else {
          // If doc not created, create default
          await updateDoc(userRef, {
            email: user.email,
            language: "English",
            theme: "Light",
          });
          setPreferences({
            email: user.email,
            language: "English",
            theme: "Light",
          });
          setExistingPassword("");
        }
      } else {
        setUserId(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePreferencesChange = (e) => {
    const { name, value } = e.target;
    setPreferences({ ...preferences, [name]: value });
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return alert("⚠️ No user logged in.");

    const userRef = doc(dbase, "users", userId);

    // ----- Password Validation -----
    if (passwordData.newPassword || passwordData.confirmPassword) {
      if (existingPassword) {
        // Case: user already has a password
        if (passwordData.currentPassword !== existingPassword) {
          alert("❌ Current password is incorrect.");
          return;
        }
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        alert("❌ New password and confirm password do not match.");
        return;
      }
      if (passwordData.newPassword.length < 6) {
        alert("❌ New password must be at least 6 characters.");
        return;
      }

      await updateDoc(userRef, {
        password: passwordData.newPassword,
      });
      setExistingPassword(passwordData.newPassword);
      alert("✅ Password updated successfully!");
      await auth.signOut();
       navigate("/Auth");
    }

    // ----- Update Preferences -----
    await updateDoc(userRef, {
      theme: preferences.theme,
      language: preferences.language,
    });

    alert("✅ Preferences updated successfully!");

  };

  if (loading) return <p style={{ color: "white" }}>Loading settings...</p>;

  return (
    <div>
      <Header />
      <div className="settings-pages-container">
        <h1>⚙️ Settings</h1>
        <form onSubmit={handleSubmit} className="settings-pages-form">
          {/* Preferences Section */}
          <div className="settings-box">
            <h2>Preferences</h2>
            <label>Email (not editable)</label>
            <input type="email" value={preferences.email} disabled />

            <label>Language</label>
            <select
              name="language"
              value={preferences.language}
              onChange={handlePreferencesChange}
            >
              <option>English</option>
              <option>हिंदी</option>
              <option>Español</option>
              <option>Français</option>
            </select>

            <label>Theme</label>
            <select
              name="theme"
              value={preferences.theme}
              onChange={handlePreferencesChange}
            >
              <option>Light</option>
              <option>Dark</option>
            </select>
          </div>

          {/* Security Section */}
          <div className="settings-box">
            <h2>Security Settings</h2>

            {existingPassword ? (
              <>
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                />
              </>
            ) : (
              <p style={{ color: "#aaa" }}>
                No password set yet. Please create a new one.
              </p>
            )}

            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
            />
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
            />

            <button type="submit" className="save-btn">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
