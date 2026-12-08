import React, { useEffect, useState, useRef } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./LeftComponent.css";

const LeftComponent = () => {
  const [user, setUser] = useState(null);
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleGetStarted = () => {
    if (user) {
      // Show dialog if logged in
      if (dialogRef.current) {
        dialogRef.current.showModal();
      }
    } else {
      // Redirect to login page
      navigate("/auth");
    }
  };

  const handleOptionClick = (path) => {
    if (dialogRef.current) {
      dialogRef.current.close();
    }
    navigate(path);
  };

  return (
    <div className="hero-content">
      <h1>Decentralized Renewable Energy Marketplace</h1>
      <p>
        Empowering the future with clean, transparent, and decentralized energy
        solutions.
      </p>
      <button onClick={handleGetStarted} className="cta-button">
        GET STARTED
      </button>

      {/* Dialog Box */}
      <dialog ref={dialogRef} className="options-dialog">
        <h3>Choose an option</h3>
        <button
          className="option-btn"
          onClick={() => handleOptionClick("/Buy Tokens")}
        >
          Buy Tokens
        </button>
        <button
          className="option-btn"
          onClick={() => handleOptionClick("/Buy Energy Credits")}
        >
          Buy Energy
        </button>
        <button
          className="close-btn"
          onClick={() => dialogRef.current.close()}
        >
          Cancel
        </button>
      </dialog>
    </div>
  );
};

export default LeftComponent;
