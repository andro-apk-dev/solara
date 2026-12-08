import React, { useState, useEffect } from "react";
import { dbase, auth, } from "../firebaseConfig";
import { doc, getDoc, setDoc,updateDoc } from "firebase/firestore";
import {  } from "firebase/storage";
import "./UserProfile.css";
import Header from "../components/Header";

function UserProfile() {
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    mobile: "",
    bio: "",
    profileImage: "",
    address: "",
    city: "",
    country: "",
    website: "",
    twitter: "",
    linkedin: "",
  });
  const [verified,setVerified]=useState(false);
  const [user,setUser]=useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [preview,setPreview]=useState("");
  const[imageURL,setImageURL]=useState("");
  const [url,setURL]=useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;
      const docRef = doc(dbase, "users", user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setProfile((prev) => ({ ...prev, ...snap.data() }));
        setImageURL(snap.data().profileImage || user.photoURL || "");
        setPreview(snap.data().profileImage || user.photoURL || "")
        setUser(user.uid);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);

    /*const user = auth.currentUser;
    const storageRef = ref(storage, `profileImages/${user.uid}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);*/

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
          console.log(data.url,user.uid);
          setImageURL(uploadedUrl);
          await updateDoc(doc(dbase, "users", user), {
            profileImage: uploadedUrl,
          });
          setProfile({ ...profile, profileImage: uploadedUrl });
          setUploading(false);
          setVerified(true);
        }catch(err){
          console.error("ImageKit upload failed:", err);
        }
  };

  const saveProfile = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const docRef = doc(dbase, "users", user.uid);
    await setDoc(docRef, profile, { merge: true });
    alert("Profile updated successfully!");
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
       <Header/>
    <div className="profile-container">
      <h1>Edit Profile</h1>

      {/* Profile Image */}
      <div className="profile-image-section">
        <label htmlFor="imageInput" className="circular-image">
            {preview ? (
              <img src={preview} alt="Profile" />
            ) : imageURL ? (
              <img src={imageURL} alt="Profile" />
            ) : (
              ""
            )}
          </label>
        <input type="file" onChange={handleImageUpload} />
        {uploading && <p>Uploading...</p>}
      </div>

      {/* Profile Form */}
      <div className="profile-form">
        <input type="text" name="name" placeholder="Full Name"
          value={profile.username} onChange={handleChange} />
        <input type="email" name="email" placeholder="Email"
          value={profile.email} onChange={handleChange} />
        <input type="tel" name="mobile" placeholder="Mobile Number"
          value={profile.mobile} onChange={handleChange} />
        <textarea name="bio" placeholder="Bio"
          value={profile.bio} onChange={handleChange} />
        <input type="text" name="address" placeholder="Address"
          value={profile.address} onChange={handleChange} />
        <input type="text" name="city" placeholder="City"
          value={profile.city} onChange={handleChange} />
        <input type="text" name="country" placeholder="Country"
          value={profile.country} onChange={handleChange} />
        <input type="url" name="website" placeholder="Website"
          value={profile.website} onChange={handleChange} />
        <input type="url" name="twitter" placeholder="Twitter Profile"
          value={profile.twitter} onChange={handleChange} />
        <input type="url" name="linkedin" placeholder="LinkedIn Profile"
          value={profile.linkedin} onChange={handleChange} />

        {/* Save Button */}
        <button className="save-btn" onClick={saveProfile}>
          Save Profile
        </button>
      </div>
      </div>
    </div>

  );
}

export default UserProfile;
