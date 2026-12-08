import React, { useEffect, useState,useRef } from "react";
import "./BuyEnergyCredits.css"; // external CSS file
import Header from "../components/Header";
import { getAuth} from "firebase/auth";
import {getFirestore,doc,getDoc, setDoc, collection} from "firebase/firestore";
import { ethers } from "ethers";
import { dbase } from "../firebaseConfig";

const BuyEnergyCredits = () => {
  const INIT_TRADES = { Solar: [], Wind: [], Hydro: [] };
  const VALID=new Set(["Solar","Wind","Hydro"]);
  const [trades, setTrades] = useState(INIT_TRADES);
  const [userData,setUserData]=useState(null);
  const [walletAddress,setWalletAddress]=useState(null);
  const [walletPrivateKey,setWalletPrivateKey]=useState(null);
  const [amount, setAmount] = useState("");
  const [totalCost, setTotalCost] = useState(0);
  const [message, setMessage] = useState("");
    //const [messageAdd, setMessage] = useState("");
  const [walletBalance, setWalletBalance] = useState(0); // initial wallet balance
  const [addAmount, setAddAmount] = useState(""); // fund input
  const [sellOrders,setSellOrders] = useState([]);
  const[selectedOrder,setSelectedOrder]=useState(null);
  const[timer,setTimer]=useState(0);
  // Fetch trade every 5 seconds
  useEffect(()=>{
        const auth=getAuth();
        const firestore=getFirestore();
        const unsubscribe= auth.onAuthStateChanged(async(user)=>{
            if(user){
                const userDocRef=doc(firestore,"users",user.uid);
                const userDoc=await getDoc(userDocRef);
                //console.log("Fire store data",userDoc);
                if(userDoc.exists()){
                setUserData((prev)=>({
                    ...prev,
                    uid:user.uid,
                    email:user.email,
                    name:userDoc.data().username || user.displayName || "User",
                    photoURL: userDoc.data().photoURL || user.photoURL,
                    walletAddress:prev?.walletAddress||userDoc.data().walletAddress || null
                    }));
                    /*if(userDoc.data().walletAddress){
                        setWalletConnected(true);
                    }*/
                   if(userDoc.data().walletAddress){
                   setWalletAddress(userDoc.data().walletAddress);
                   setWalletPrivateKey(userDoc.data().encryptedPrivateKey);
                   }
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
    const fetchData = async () => {
      const res_user=await fetch("http://localhost:5001/get-energy-sell",{
              method:"POST",
              headers:{"Content-Type":"application/json"},
              body:JSON.stringify({
                walletAddress: walletAddress,
              })
            });
            console.log(walletAddress);
           const data_user=await res_user.json();
            if(data_user.success){
              if(data_user.order.length>0){
              const orders=data_user.order;
              console.log(orders);
              if(orders.length>0 && Object.keys(orders[0]).length===0){
                orders.shift();
              }
              setTrades((prev)=>{
                const update={...prev};
                orders.forEach((order)=>{
                  const key=order.energyType;
                  const group=update[key]??[];
                  const exists=group.some((o)=>o.id==order.id);
                  if(!exists){
                    update[key]=[...group,order]
                    if(update[key].length>10){
                      update[key]=update[key].slice(-10);
                    }
                  }
                });
                return update;
              });//pending from here
        }
      }
      const res = await fetch("http://localhost:5001/buy-energy-list");
      const data = await res.json();
      if(data.success){
      const order=data.order;
      const key=VALID.has(order.energyType)?order.energyType:"Solar";
      //console.log(order);
      setTrades(prev => {
        const updated={
        ...prev,
        [key]: [...(prev[key]??[]), order],
      };
      for(let k in trades){
        if(trades[k].length>10){
          trades[k]=[];
        }
      }
      return updated;
    });
      

    }else{
      console.log('Error fetching data:',data.error);
    }
  };
    
    fetchData(); // initial
    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, [walletAddress]);
 useEffect(() => {
     if (!userData || !userData.walletAddress) return;
     const fetchCurrentBalance = async () => {
       try {
         const res = await fetch("http://localhost:5001/get-wallet-balance", {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ walletAddress: walletAddress }),
         });
         const data = await res.json();
         setWalletBalance((data.totaltokens*1).toFixed(0) || 0);
       } catch (error) {
         console.error("❌ Error fetching wallet balance:", error);
       }
     };
 
     fetchCurrentBalance(); // run once immediately
     const interval = setInterval(fetchCurrentBalance, 10000);
 
     return () => clearInterval(interval);
   }, [userData]);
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

  const handleBuy = (order) => {
    if(!userData){
      alert('Please sign in');
      return;
    }
    if (!walletBalance || isNaN(walletBalance) || walletBalance <= 0) {
      alert("⚠️ Add tokens.");
      return;
    }

    if (walletBalance < Number(order.tokens)) {
      alert("❌ Insufficient wallet balance.");
      return;
    }
    setSelectedOrder(order);
  };

  const confirmPurchase=async()=>{ 
      try{
        const res=await fetch("http://localhost:5001/buy-energy",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            buyer:userData.walletAddress,
            buyerPrivateKey:walletPrivateKey,
            email:userData.email+"_solara_key",
            sellerAddress:selectedOrder.seller,
            id:selectedOrder.id,
            tokens:selectedOrder.tokens,
          })
        });
        const data=await res.json();
        if(data.success){
        setWalletBalance(walletBalance - selectedOrder.tokens);
        console.log(selectedOrder);
        
        await setDoc(doc(collection(dbase,"energytransactions"),Number(selectedOrder.id).toString()),{
          uid:userData.uid,
          id:selectedOrder.id,
          sellerid:selectedOrder.sellerid,
          seller:selectedOrder.seller,
          buyer:userData.walletAddress,
          tokens:selectedOrder.tokens,
          energyType:selectedOrder.energyType,
          units:selectedOrder.units,
          txHash:data.txHash,
          block:data.block,
          date:selectedOrder.createdAt,
          createdAt:Date.now(),
          sellerBalance:data.sellerBalance,
          buyerBalance:data.buyerBalance,
          type:'buy',
          status:'completed'
        });
        alert(`✅ You have successfully bought ${selectedOrder.energyType} ${selectedOrder.units} with ${selectedOrder.tokens} SLR tokens. Order No.:${data.txHash}`);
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
  return (
    <div>
    <Header/>
    <div className="buy-energy-credits-container">
      <div>
      <h1 className="buy-energy-credits-container-page-title">Buy Energy Credits</h1>
        <div className="buy-energy-credits-wallet-balance">Wallet address: {walletAddress}</div>
        <div className="buy-energy-credits-wallet-balance">Current Balance: {walletBalance} SLR</div>     
      </div>
      <div className="buy-energy-credits-tables-container ">
        {Object.keys(trades).map((type) => (
          <div key={type} className="buy-energy-credits-energy-card">
            <h2 className="buy-energy-credits-energy-title">{type} Energy</h2>
            <table className="buy-energy-credits-energy-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Units</th>
                  <th>Tokens</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {trades[type].map((trade) => (
                  <tr key={trade.id}>
                    <td>{trade.id}</td>
                    <td>{trade.units}</td>
                    <td>{trade.tokens}</td>
                    <td>
                      <button className="buy-energy-credits-buy-btn" onClick={()=>handleBuy(trade)}>Buy</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {
            selectedOrder &&(
              <div className="buy-energy-credits-dialog-overlay">
                <div className="buy-energy-credits-dialog-box">
                  <h3>Confirm Purchase</h3>
                  <p><b>Trader Details</b></p>
                  <p>{selectedOrder.id}</p>
                  <p><b>Units:</b>{selectedOrder.units} Units</p>
                  <p><b>Tokens:</b>{selectedOrder.tokens}</p>
                  <p><b>Time left:</b>{timer} sec</p>
                  <div className="buy-energy-credits-dialog-actions">
                    <button onClick={confirmPurchase}>Confirm</button>
                    <button onClick={()=>setSelectedOrder(null)}>Back</button>
                  </div>
                </div>
              </div>
            )
          }
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default BuyEnergyCredits;
