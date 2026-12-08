import React, { useState, useEffect } from "react";
import "./SellEnergyCredits.css";
import { dbase } from "../firebaseConfig"; 
import { getAuth,onAuthStateChanged,} from "firebase/auth";
import {
  onSnapshot,
  addDoc,
  deleteDoc,
} from "firebase/firestore";
import{
  getFirestore,
  doc,

  getDoc,
  setDoc,
  collection,
  query,
  where} from "firebase/firestore";
import Header from "../components/Header";
const SellEnergyCredits = ({ userId }) => {

    const energyTypes = ["Solar","Wind","Hydro"];
    const [usedGrouped,setUsedGroup]=useState([]);
    const [type,setType]=useState([]);// user available energy credits
    const [sellOrders, setSellOrders] = useState([]); // active sell orders
    const [selectedType, setSelectedType] = useState("");
    const [amount, setAmount] = useState(0);
    const [tokens,setTokens]=useState(0);
    const[uid,setUid]=useState("");
    const [loading, setLoading] = useState(false);
    const [userData,setUserData]=useState(null);
    const [walletAddress,setWalletAddress]=useState(null);
    const [walletPrivateKey,setWalletPrivateKey]=useState(null);
    const auth=getAuth();
    const firestore=getFirestore();
    // Fetch user energy credits from Firestore
    useEffect(()=>{
            const unsubscribe= onAuthStateChanged(auth,async(user)=>{

                if(user){
                    const userDocRef=doc(firestore,"users",user.uid);
                    const userDoc=await getDoc(userDocRef);
                  
                    if(userDoc.exists()){
                    setUserData({
                        uid:user.uid,
                        email:user.email,
                        name:userDoc.data().username || user.displayName || "User",
                        photoURL: userDoc.data().photoURL || user.photoURL,
                        walletAddress:userDoc.data().walletAddress || null
                        });
                        
                      setWalletAddress(userDoc.data().walletAddress);
                      setWalletPrivateKey(userDoc.data().encryptedPrivateKey);
                      setUid(userDoc.data().uid);
                      currentSelling(userDoc.data().walletAddress);
                    }else{
                        setUserData({
                            uid:user.uid,
                            email:user.email,
                            name:user.displayName||"User",
                            photoURL:user.photoURL || "",
                            walletAddress:null
                        });
                    }
                }else{
                  
                    setUserData(null);
                }
            });
            return ()=>unsubscribe();
    },[]);
    useEffect(() => {
      if (!uid) return;
    
      const q = query(
        collection(dbase, "energytransactions"),
        where("uid", "==", uid),
        where("type","==","buy"),
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc)=>({
          id:doc.id,
          ...doc.data(),
        }));
      const grouped=data.reduce((acc,tx)=>{ 
       const category= tx.energyType;
       const amount=tx.units || 0;
       if(!acc[category]){
        acc[category]=0;
       }
       acc[category]+=amount;
       return acc;
      },{});
      
      setType(grouped);
      console.log(grouped);
      });
      return () => unsubscribe();
    }, [uid]);

    const currentSelling=async(walletAddress) => {
        try{
            const res=await fetch("http://localhost:5001/get-energy-sell",{
              method:"POST",
              headers:{"Content-Type":"application/json"},
              body:JSON.stringify({
                walletAddress:walletAddress
              })
            });
           const data=await res.json();
            if(data.success){
              if(data.order.length>0){
              const orders=data.order;
              if(orders.length>0 && Object.keys(orders[0]).length===0){
                orders.shift();
              }
                setSellOrders(orders);
                console.log(orders);
                const usedGrouped = orders.reduce((acc, tx) => {
                  if (!acc[tx.energyType]) acc[tx.energyType] = 0;
                        acc[tx.energyType] += Number(tx.units) || 0;
                        return acc;
                }, {});
        
                setUsedGroup(usedGrouped);
              }else{
                setSellOrders([]);
                console.log(data.error);
              }
            }else{
              setSellOrders([]);
            }
            
        }catch(error){
          console.log(error);
        }
    };
  
 

  const handleSell = async () => {
    if (!selectedType || !amount || !tokens) return alert("Please fill all fields");
    
    if((type[selectedType] || 0)-(usedGrouped[selectedType]|| 0)<Number(amount) || tokens<=0) return alert("Inseffucient please fill amount or tokens");
    setLoading(true);
    try {
         
          const res= await fetch("http://localhost:5001/add-to-energy-seller",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            sellerid:uid,
            walletAddress:userData.walletAddress,
            units:amount,
            energytype:selectedType,
            tokens:tokens
          })
        });

      
      const data=await res.json();
      if(data.success){
        alert(`Add to sell units`);
        const order=data.order;
        setSellOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev; // avoid duplicate
        return [...prev, order];
        });
        setUsedGroup((prev) => ({
            ...prev,
            [order.energyType]: (prev[order.energyType] || 0) + Number(order.units || 0),
          }));
      
        setAmount("");
        setSelectedType("");
        setTokens("");
        
      }else{
        alert(`Failed to send units`);
        console.log(data);
        setAmount("");
        setSelectedType("");
        setTokens("");
      }
      
    } catch (err) {
      console.error(err);
      alert("Failed to create sell order");
    } finally {
      setLoading(false);
    }
  };

  // Cancel Order
  const cancelOrder = async (order) => {
    try {
      const res=await fetch("http://localhost:5001/cancelled-energy-trade",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          id:order.id
        })
      });
      const data=await res.json();
      if(data.success){
        
       
       setSellOrders((prev) => prev.filter((o) => o.id !== order.id))
       setUsedGroup((prev) => {
        const updated = { ...prev };
        const units = Number(order.units) || 0;

    if (updated[order.energyType]) {
      updated[order.energyType] -= units;
      if (updated[order.energyType] <= 0) {
        delete updated[order.energyType]; // remove key if no units left
      }
    }
    return updated;
    });
        alert(`Your Order ${order.id} cancelled`);
       
      }else{
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to cancel order");
    }
  };

  return (
    <div className="sell-energy-container">
      <Header/>
    <div className="sell-energy-wrapper">
      {/* Left: Sell Form */}
      <div className="sell-energy-form">
       <h2>Sell Energy Credits</h2>
       <table className="sell-energy-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Reserve(Units)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Solar</td>
            <td>{(type.Solar || 0) - (usedGrouped.Solar || 0)}</td>
          </tr>
          <tr>
            <td>Wind</td>
            <td>{(type.Wind || 0) - (usedGrouped.Wind || 0)}</td>
          </tr>
          <tr>
            <td>Hydro</td>
            <td>{(type.Hydro || 0) - (usedGrouped.Hydro || 0)}</td>
          </tr>
        </tbody>
       </table>
        <label>Energy Type</label>
        <select
          value={selectedType}
          onChange={(e) => {
            const t=e.target.value;
            setSelectedType(t);
            setAmount((type[t] || 0) - (usedGrouped[t] || 0));
          }
         }
        >
          <option value="">-- Select Type --</option>
          {energyTypes.map((e) => (
            <option id={e} value={e}>
              {e}
            </option>
          ))}
        </select>

        <label>Units</label>
        <input
          type="number"
          placeholder="Enter units"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <label>Amount (tokens)</label>
        <input
          type="number"
          placeholder="Enter tokens"
          value={tokens}
          onChange={(e) => setTokens(e.target.value)}
        />
        <button onClick={handleSell} disabled={loading}>
          {loading ? "Processing..." : "Sell"}
        </button>
      </div>

      {/* Right: Active Orders Table */}
      <div className="sell-energy-orders">
        <h2>Active Sell Orders</h2>
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Energy Type</th>
              <th>Reserve(Units)</th>
              <th>Price(Tokens)</th>
              <th>Status</th>
              <th >Cancel</th>
            </tr>
          </thead>
          <tbody>
            {sellOrders.length > 0 ? (
              sellOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.energyType}</td>
                  <td>{order.units}</td>
                  <td>{order.tokens} SLR</td>
                  <td>{order.status}</td>
                  <td >
                    <button
                      className="sell-energy-table-btn"
                      onClick={() => cancelOrder(order)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No active orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    </div>
  );
};

export default SellEnergyCredits;
