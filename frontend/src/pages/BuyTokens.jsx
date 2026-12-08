import React, { useEffect, useState } from "react";
import "./BuyTokens.css";
import Header from "../components/Header";
import { getAuth} from "firebase/auth";
import {getFirestore,doc,getDoc, setDoc, collection} from "firebase/firestore";
import { ethers } from "ethers";
import { dbase } from "../firebaseConfig";
const BuyTokens = () => {
  const [userData,setUserData]=useState(null);
  const [tokenPrice, setTokenPrice] = useState(0);
  const [amount, setAmount] = useState("");
  const [totalCost, setTotalCost] = useState(0);
  const [message, setMessage] = useState("");
  //const [messageAdd, setMessage] = useState("");
  const [walletBalance, setWalletBalance] = useState(1000); // initial wallet balance
  const [addAmount, setAddAmount] = useState(""); // fund input
  const [sellOrders,setSellOrders] = useState([]);
  const[selectedOrder,setSelectedOrder]=useState(null);
  const[timer,setTimer]=useState(0);
  useEffect(()=>{
      const auth=getAuth();
      const firestore=getFirestore();
      const unsubscribe= auth.onAuthStateChanged(async(user)=>{
       
          if(user){
              const userDocRef=doc(firestore,"users",user.uid);
              const userDoc=await getDoc(userDocRef);
              //console.log("Fire store data",userDoc);
              if(userDoc.exists()){
              setUserData({
                  uid:user.uid,
                  email:user.email,
                  name:userDoc.data().username || user.displayName || "User",
                  photoURL: userDoc.data().photoURL || user.photoURL,
                  walletAddress:userDoc.data().walletAddress || null
                  });
                  /*if(userDoc.data().walletAddress){
                      setWalletConnected(true);
                  }*/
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
  // Fetch token price
  useEffect(()=>{
    const fetchSellers=async()=>{
      try{
        const response=await fetch("http://localhost:5001/seller-tokens");
        const data=await response.json();
        console.log(data);
        setSellOrders(data.sellOrders);
      }catch(error){
        console.log("Error to fetch data",error);
      }
    };
    fetchSellers();
    const interval = setInterval(fetchSellers, 30000);
    return () => clearInterval(interval);
  },[]);
  useEffect(()=>{
    const script=document.createElement("script");
    script.src="https://checkout.razorpay.com/v1/checkout.js";
    script.async=true;
    document.body.appendChild(script);
    return ()=>{
      document.body.removeChild(script);
    };
  },[]);
  useEffect(() => {
    const fetchTokenPrice = async () => {
      try {
        const response = await fetch("http://localhost:5001/get-token-price");
        const data = await response.json();
        console.log(data);
        setTokenPrice(data.price);
      } catch (error) {
        console.error("Error fetching price:", error);
      }
    };
    fetchTokenPrice();
    const interval = setInterval(fetchTokenPrice, 10000);
    return () => clearInterval(interval);
  }, []);
  useEffect(()=>{
    let countdown;
    if(selectedOrder){
      setTimer(60);
      countdown=setInterval(()=>{
        setTimer((prev)=>{
          if(prev<=1){
            clearInterval(countdown);
            setSelectedOrder(null);
            return 0;
          }
          return prev-1;
        });
      },1000);
    }
    return ()=>clearInterval(countdown);
  },[selectedOrder]);
  // Handle Add Funds
  const handleAddFunds = async() => {
    if (!addAmount || isNaN(addAmount) || addAmount <= 0) {
      alert("⚠️ Enter a valid fund amount.");
      return;
    }
    try{
      const response=await fetch("http://localhost:5001/add-fund",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({amount:addAmount})
      });
      const order=await response.json();
      const options={
        key:"rzp_test_R7vRMR6ScntOa7",
        amount:order.amount,
        name:userData.name,
        description:"Add funds to wallet",
        order_id:order.id,
        handler:function(response){
          setWalletBalance(walletBalance + Number(addAmount));
          setAddAmount("");
          alert(`₹${addAmount} added from bank account to wallet!`);
          console.log("Payment successful! Payment ID: " + response.razorpay_payment_id)
        },
        prefill:{
          name:userData.name,
          email:userData.email,
          contact:"122222"
        },
        theme:{
          color:"#3399CC"
        }
      }
      const rzp=new window.Razorpay(options);
      rzp.open();
      
    }catch(error){
      console.error("Payment error",error);
    }
    
  };

  // Handle Buy
  const handleBuy = (order) => {
    if(!userData){
      alert('Please sign in.');
      return;
    }
    if (!walletBalance || isNaN(walletBalance) || walletBalance <= 0) {
      setMessage("⚠️ Enter a valid amount.");
      return;
    }

    if (walletBalance < totalCost) {
      setMessage("❌ Insufficient wallet balance.");
      return;
    }
    setSelectedOrder(order);
  };
  const confirmPurchase=async()=>{ 
    try{
      const res=await fetch("http://localhost:5001/buy",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          buyer:userData.walletAddress,
          sellerAddress:selectedOrder.address,
          //seller:selectedOrder.seller,
          id:selectedOrder.id,
          qty:selectedOrder.selltokens,
          price:selectedOrder.price

        })
      });
      const data=await res.json();
      if(data.success){
      setWalletBalance(walletBalance - selectedOrder.price);
      console.log(selectedOrder);
      await setDoc(doc(collection(dbase,"transactions"),selectedOrder.id),{
        uid:userData.uid,
        id:selectedOrder.id,
        seller:selectedOrder.address,
        buyer:userData.walletAddress,
        qty:selectedOrder.selltokens,
        price:selectedOrder.price,
        txHash:data.txHash,
        block:data.block,
        date:selectedOrder.date,
        createdAt:Date.now(),
        sellerBalance:data.sellerBalance,
        buyerBalance:data.buyerBalance,
        type:'buy',
        status:'completed'
      });
      alert(`✅ You have successfully bought ${selectedOrder.selltokens} SLR tokens. Order No.:${data.txHash}`);
      const index = sellOrders.findIndex(order => order.id === selectedOrder.id);
      if (index !== -1) {
        sellOrders.splice(index, 1);
      }
      setAmount("");
      setSelectedOrder(false);
    }else{
      alert(`Error:${data.error}`);
      }
    }catch(error){
      console.error(error);
      alert(`Server error:`,error);
    }
  };

  // Calculate cost
  useEffect(() => {
    setTotalCost((amount * tokenPrice).toFixed(2));
  }, [amount, tokenPrice]);

  return (
    <div>
      <Header />
      <div className="trade-container">
        {/* Left Column - Wallet */}
        <div className="wallet-section">
          <table className="add-fund-table">
            <thead>
             <tr>
              <th><h2 className="wallet-title">Wallet</h2></th>
              <th><p className="wallet-title">Balance: ₹{walletBalance.toFixed(2)}</p></th>
          </tr>
          </thead>
          <tbody>
            <tr>
              <td>
            <div className="add-fund">
            <input
              type="number"
              value={addAmount}
              onChange={(e) => setAddAmount(e.target.value)}
              placeholder="Enter amount"
            />
            </div>
            </td>
            <td>
            <button onClick={handleAddFunds}>Add Fund</button>
            </td>
          </tr>
          </tbody> 
          </table>
          {message && <p className="message">{message}</p>}
        </div>

        {/* Right Column - Seller Orders */}
        <div className="column seller-section">
          <h2 className="title-sell">Seller Orders</h2>
          <table className="sell-table">
            <thead>
              <tr>
                <th>Seller</th>
                <th>Qty</th>
                <th>Price (INR)</th>
                <th>Time</th>
                <th>Buy</th>
              </tr>
            </thead>
            <tbody>
              {sellOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.address}</td>
                  <td>{order.selltokens}</td>
                  <td>{order.price}</td>
                  <td>{order.date}</td>
                  <td>
                    <button className="buy-button" onClick={() => handleBuy(order)}>
                      Buy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {
            selectedOrder &&(
              <div className="dialog-overlay">
                <div className="dialog-box">
                  <h3>Confirm Purchase</h3>
                  <p><b>Seller</b></p>
                  <p>{selectedOrder.address}</p>
                  <p><b>Quantity:</b>{selectedOrder.selltokens}</p>
                  <p><b>Price:</b>₹{selectedOrder.price}</p>
                  <p><b>Time left:</b>{timer} sec</p>
                  <div className="dialog-actions">
                    <button onClick={confirmPurchase}>Confirm</button>
                    <button onClick={()=>setSelectedOrder(null)}>Back</button>
                  </div>
                </div>
              </div>
            )
          }
           {message && <p className="message">{message}</p>}
        </div>
      </div>
    </div>
  );
};

export default BuyTokens;