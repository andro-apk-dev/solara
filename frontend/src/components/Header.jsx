import React, { useEffect, useState } from "react";
import "./Header.css";
import "./signin-icon.css";

import { Link } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import SettingIcon from "../Icon/setting-svg.svg";
import { getFirestore, doc, getDoc, updateDoc } from "firebase/firestore";

const Header = () => {
  const [activeMenu, setActiveMenu] = useState(null);
  const [userData, setUserData] = useState(null);
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const menuItems = [
    { title: "Home", subitems: ["Overview", "Latest Updates", "Quick Start Guide"] },
    { title: "Dashboard", subitems: ["Energy Overview", "Token Statistics", "Rewards"] },
    { title: "Marketplace", subitems: ["Buy Tokens", "Sell Tokens", "Trade History"] },
    { title: "Energy Trade", subitems: ["Buy Energy Credits", "Sell Energy Credits", "Energy Auctions"] },
    { title: "My Tokens", subitems: ["My Tokens", "Transfer Tokens", "Transaction History "] },
    { title: "Trades", subitems: ["Energy Dashboard", "Auction History"] },
    { title: "Price Management", subitems: ["Set Prices (Admin Only)", "View Price Trends", "Price Analytics"] },
    { title: "Analytics", subitems: ["Energy Consumption", "Production Insights", "User Reports"] },
    { title: "Virtual Hub", subitems: ["Interactive Tutorials"] },
  ];

  useEffect(() => {
    const auth = getAuth();
    const firestore = getFirestore();
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const userDocRef = doc(firestore, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserData({
            uid: user.uid,
            name: userDoc.data().username || user.displayName || "User",
            photoURL: userDoc.data().profileImage || user.photoURL,
          });
        } else {
          setUserData({
            uid: user.uid,
            name: user.displayName || "User",
            photoURL: user.photoURL || "",
          });
        }
      } else {
        setUserData(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      const auth = getAuth();
      await signOut(auth);
      setUserData(null);
      alert("Signed out successfully.");
    } catch (error) {
      console.log("Error", error);
      alert("Error signing out");
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    const nameParts = name.trim().split(" ");
    return nameParts.map((part) => part[0].toUpperCase()).join("").slice(0, 2);
  };

  return (
    <header className="header">
      <div className="logo">
        SOLARA
        <div className="slogan">Empowering the Future with Renewable Energy</div>
      </div>
      <nav>
        <ul>
          {menuItems.map((item, index) => (
            <li
              key={item.title}
              onMouseEnter={() => setActiveMenu(index)}
              onMouseLeave={() => setActiveMenu(null)}
              className="nav-item"
            >
              <Link to="/">{item.title}</Link>
              {item.subitems && (
                <ul className={`submenu ${activeMenu === index ? "active" : ""}`}>
                  {item.subitems.map((subItem) => (
                    <li key={subItem} className="submenu-item">
                      <Link to={`/${subItem.replace(/\s+g/, "-")}`}>{subItem}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div>
        {userData ? (
          <div className="user-info">
            {userData?.photoURL ? (
              <img src={userData.photoURL} alt="Avatar" className="user-avatar" />
            ) : (
              <div className="avatar-circle">{getInitials(userData.name)}</div>
            )}
            <span className="user-name">{userData.name}</span>
            {/*Setting button*/}
            <div className="settings-container">
              <button
                className="settings-button"
                onClick={() => setIsSettingOpen(!isSettingOpen)}
              >
                <img src={SettingIcon} alt="Settings" className="settings-icon" />
              </button>
              {isSettingOpen && (
                <ul className="settings-menu">
                  <li>
                    <Link to="/Profile">Profile</Link>
                  </li>
                  <li>
                    <Link to="/Settings">Settings</Link>
                  </li>
                  <li onClick={handleSignOut}>Logout</li>
                </ul>
              )}
            </div>
          </div>
        ) : (
          <>
            <button
              className="signin-button"
              onClick={() => (window.location.href = "/auth")}
            >
              Sign In
            </button>
            <button
              className="create-button"
              onClick={() => (window.location.href = "/auth")}
            >
              Create
            </button>
          </>
        )}
      </div>
    </header>
  );
};
export default Header;
