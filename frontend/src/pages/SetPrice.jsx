import React, { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import "./SetPrice.css";

const SetPrice = () => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        // check role from Firestore
        const userDoc = await getDoc(doc(dbase, "users", user.uid));
        if (userDoc.exists() && userDoc.data().role === "admin") {
          setIsAdmin(true);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSetPrice = async (e) => {
    e.preventDefault();
    if (!newPrice) {
      setStatus("Enter a price value");
      return;
    }

    try {
      await setDoc(doc(dbase, "prices", "currentPrice"), {
        value: parseFloat(newPrice),
        updatedAt: new Date().toISOString(),
        updatedBy: user.uid,
      });
      const res=await fetch("http://localhost:5001/updateprice",{
        method:"POST",  
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(
            { price:newPrice})
        });
      const data=await res.json();
      if(data.success){
      setStatus("✅ Price updated successfully!");
      setNewPrice("");
      }else{
        setStatus("❌ Error updating price",data.error);
      }
    } catch (error) {
      console.error("Error updating price:", error);
      setStatus("❌ Error updating price");
    }
  };

  return (
    <div>
      <Header />
      <div className="set-price-container">
        <h1>Set Token Price</h1>
        {isAdmin ? (
          <form className="set-price-form" onSubmit={handleSetPrice}>
            <input
              type="number"
              step="0.01"
              placeholder="Enter new price"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />
            <button type="submit">Update Price</button>
          </form>
        ) : (
          <p className="not-authorized">🚫 You are not authorized to set prices.</p>
        )}
        {status && <p className="status-message">{status}</p>}
      </div>
    </div>
  );
};

export default SetPrice;
