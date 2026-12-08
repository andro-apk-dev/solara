import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getDoc, doc, updateDoc } from "firebase/firestore";
import { dbase, storage } from "../firebaseConfig";
import axios from "axios";
import "./ProfilePage.css";
import { getAuth} from "firebase/auth";
//<p><strong>Owner Balance:</strong> {ownerBalance} SLR</p>

const ProfilePage = () => {
  const auth = getAuth();
  const user = auth.currentUser;
  const [preview, setPreview] = useState(null);
  const [imageURL, setImageURL] = useState("");
  const [bio, setBio] = useState(""); 
  const[walletAddress,setWalletaddress]=useState("");
  const[ownerBalance,setOwnerBalance]=useState("Loading...");
  const [tokenBalance, setTokenBalance] = useState("Loading...");
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const fetchData = async () => {
      const userRef = doc(dbase, "users", user.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        setBio(data.bio || "");
        setImageURL(data.profileImage || "");
        setWalletaddress(data.walletAddress||"");
      }
    };
  const fetchOwnerBalance = async () => {
  try {
    const res = await axios.get("http://127.0.0.1:5001/owner-balance");
    console.log("Owner address:", res.data.owner);
    console.log("Owner balance:", res.data.balance);
    // You can set it to a state if needed
    setOwnerBalance(res.data.balance);
  } catch (err) {
    setError("Error fetch owner balance:"+err);
    console.error("Failed to fetch owner balance:", err);
  }
};
    fetchData();
    fetchOwnerBalance();
  }, [user.uid]);

useEffect(() => {
    if (!walletAddress) return;
    const fetchTokenBalance = async () => {
      try {
        const res = await axios.post("http://127.0.0.1:5001/get-balance", {
          walletAddress,
        });
        setTokenBalance(res.data.balance + " SLR");
      } catch (error) {
        console.error("Error fetching balance:", error);
        setTokenBalance("Error");
      }
    };
    fetchTokenBalance();
  }, [walletAddress]);  

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
       try {
          const authRes = await fetch("http://localhost:5001/auth");
        const authData = await authRes.json();
        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileName", `profile-${user.uid}`);
        formData.append("publicKey", "public_mFMG1Zh9tb95RM+vORV7NAU+B0E=");
        formData.append("signature", authData.signature);
        formData.append("expire", authData.expire);
        formData.append("token", authData.token);
        const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
        method: "POST",
        body: formData,
      });
      
      const data = await res.json();
      const uploadedUrl = data.url;
      console.log(data.url);
      setImageURL(uploadedUrl);
      await updateDoc(doc(dbase, "users", user.uid), {
        profileImage: uploadedUrl,
      });
      setVerified(true);
    }catch(err){
      console.error("ImageKit upload failed:", err);
    }
  }
};

const handleSave = async () => {
    if (!verified) {
      alert("Please upload your image.");
      return;
    }
    await updateDoc(doc(dbase, "users", user.uid), {
      bio,
    });
    alert("Profile updated.");
    navigate("/");
  };

  return (
    <div className="profile-container">
      <h2>Profile</h2>
      <div className="profile-box">
        <div className="image-upload">
          <label htmlFor="imageInput" className="circular-image">
            {preview ? (
              <img src={preview} alt="Profile" />
            ) : imageURL ? (
              <img src={imageURL} alt="Profile" />
            ) : (
              <span>+</span>
            )}
          </label>
          <input
            id="imageInput"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
        </div>

        <label>
          Bio:
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>

          {error && <p style={{ color: "red" }}>{error}</p>}
        <p>
          Token Balance:{tokenBalance}
        </p>
        <button onClick={handleSave} disabled={!verified}>
          Save Profile
        </button>
        <button className="skip-btn" onClick={() => window.location.href = "/"}>
            Skip
        </button>
      </div>
      
    </div>
  );
};
export default ProfilePage;
