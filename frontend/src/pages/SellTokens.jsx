import React, { useEffect, useState } from "react";
import "./SellTokens.css";
import Header from "../components/Header";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, getFirestore, setDoc, updateDoc } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
const SellTokens = () => {
  const[sellTokens,setSellTokens]=useState(0);
  const [userData, setUserData] = useState(null);
  const [tokenPrice, setTokenPrice] = useState(0);
  const [totalTokens, setTotalTokens] = useState(0);
  //const[txid,setTxId]=useState(null);
  const[walletAddress,setWalletAddress]=useState(null);
  const [amount, setAmount] = useState("");
  const [totalSale, setTotalSale] = useState(0);
  const [message, setMessage] = useState("");
  const [sellOrders,setSellOrders] = useState([]);
  const [userPrice,setUserPrice]=useState("");
  //const[selectedOrder,setSelectedOrder]=useState(null);
  //const [balanceToken,setBalanceToken]=useState(0);
  //  Listen to Firebase auth state
  useEffect(() => {
    const auth = getAuth();
    const firestore = getFirestore();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userRef = doc(firestore, "users", user.uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists()) {
            const data = userDoc.data();
            console.log("✅ User Data from Firestore:", data);

            setUserData({
              uid: user.uid,
              email: user.email,
              name: data.username || user.displayName || "User",
              photoUrl: data.photoURL || user.photoURL || null,
              walletAddress: data.walletAddress || null,
            });
            setWalletAddress(data.walletAddress || null);
          } else {
            console.warn("⚠️ No Firestore doc found for user:", user.uid);
            setUserData({
              uid: user.uid,
              email: user.email,
              name: user.displayName || "User",
              photoUrl: user.photoURL || null,
              walletAddress: null,
            });
          }
          sellorders_();
        } catch (error) {
          console.error("❌ Error fetching Firestore user data:", error);
        }
      } else {
        setUserData(null);
      }
    });
    return () => unsubscribe();
  }, []);

  //  Fetch token price every 10 sec
  useEffect(() => {
    const fetchTokenPrice = async () => {
      try {
        const response = await fetch("http://localhost:5001/get-token-price");
        const data = await response.json();
        setTokenPrice(data.price);
      } catch (error) {
        console.error("❌ Error fetching price:", error);
      }
    };

    fetchTokenPrice(); // run once immediately
    const interval = setInterval(fetchTokenPrice, 10000);

    return () => clearInterval(interval);
  }, []);

  //  Fetch wallet balance when userData is ready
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
        setTotalTokens((data.totaltokens*1).toFixed(0) || 0);
      } catch (error) {
        console.error("❌ Error fetching wallet balance:", error);
      }
    };

    fetchCurrentBalance(); // run once immediately
    const interval = setInterval(fetchCurrentBalance, 10000);

    return () => clearInterval(interval);
  }, [userData]);

  const sellorders_=async()=>{
    try {
        const res = await fetch("http://localhost:5001/get-orders-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ walletAddress: walletAddress }),
        });
        const data = await res.json();
        console.log(data);
        if(data.success){
        setSellOrders(data.orders || null);
        const totalTokensFromList=data.orders.reduce((sum,order)=>sum+order.selltokens,0);
        //console.log(totalTokens);
        //const tokens=totalTokens-Number(totalTokensFromList);
        setSellTokens(Number(totalTokensFromList).toFixed(0));
        }else{
          console.log(`Not fetch error`,data.error);
        }
      } catch (error) {
        console.error("❌ Error fetching wallet balance:", error);
      }
    };

  // 🔹 Handle sell
  const handleSell = async() => {
    console.log('call handle sell');
    if (!amount || isNaN(amount) || amount <= 0 || Number(amount)>totalTokens){
      setMessage("⚠️ Enter token amount.");
      return;
    }
    if (!userPrice || isNaN(userPrice) || userPrice <=0) {
      setMessage("⚠️ Enter selling price.");
      return;
    }
    const lowerprice=(tokenPrice-(Number(tokenPrice)*0.10));
    const upperprice=(tokenPrice+(Number(tokenPrice)*0.10));
    console.log(lowerprice,upperprice,userPrice);
    if(!(lowerprice<=Number(userPrice) && Number(userPrice)<=upperprice))
    {
      setMessage("⚠️ price should be 10% upper or lower of the current price.");
      return;
    }
    try{
    const res=await fetch("http://localhost:5001/add-to-seller",{
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tokens:amount,
            walletAddress: userData.walletAddress,
            tokenPrice:totalSale
            }),
        });

     const data=await res.json();
    if(data.success){
        sellorders_();
         const order=data.order;
        console.log(order);
        await setDoc(doc(collection(dbase,"transactions"),order.id),{
        uid:userData.uid,
        id:order.id,
        seller:order.address,
        qty:order.selltokens,
        price:order.price,
        date:order.date,
        createdAt:Date.now(),
        type:'sell',
        status:'pending'
       });
       
        //setMessage(``);
        alert(`✅ You have successfully listed ${amount} SLR tokens.`);
        setAmount("0");
        setUserPrice("");
     }else{
        alert(`Error`,data.error);
     }
    }catch(error){
        console.log(error);
    }
  };


  useEffect(() => {
    if (!amount || isNaN(amount)) {
      setTotalSale(0);
    } else {
      setTotalSale((amount * Number(userPrice)).toFixed(2));
    }
  }, [amount, userPrice]);
 const handleCancelSell=async(order)=>{
  try{
        const res=await fetch("http://localhost:5001/delete-to-seller",{
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids:order.id
            }),
        });
     const data=await res.json();
    if(data.success){ 

          await updateDoc(doc(dbase,"transactions",order.id),{
            status:"deleted",
            deleteAt:new Date()
          });
          alert(`✅ Your order is cancelled.`);
          sellorders_();
        
     }else{
        alert(`Error`,data.error);
     }
    }catch(error){
        console.log(error);
    }
 };
  return (
    <div>
      <Header />
      <div className="sell-tokens-container">
        <div className="sell-tokens-box">
        <div className="info-card">
        <table className="amount-table">
          <tbody>
            <tr>
            <td>
         <div className="tokens">
         {userData ? `Totals: ${totalTokens}` : "Loading..."}
         </div>
         </td>
         <td>
         <div className="tokens">
          {userData ? `Sells : ${sellTokens}` : "Loading..."}
         </div>
         </td>
         </tr>
         </tbody>
         </table>
          <h2>Current Token Price</h2>
          <p className="price">₹{tokenPrice}</p>
        </div>
        <table className="amount-table">
          <tbody>
            <tr>
            <td>
              <div className="sell-form">
              <label>Enter token amount</label>
              </div>
            </td>
            <td>
              <div className="sell-form">
              <label>Enter price</label>
              </div>
            </td>
            </tr>
            <tr>
            <td>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
            />
            </td>
            <td>
            <input
              type="number"
              value={userPrice}
              onChange={(e) => setUserPrice(e.target.value)}
              placeholder="0"
            />
            </td>
            </tr>
        </tbody>
        </table>
        <p className="total-sale">Total Sale Value: ₹{totalSale} INR</p>
        <button className="sell-button" onClick={()=>handleSell()} disabled={!userData}>
          Sell Tokens
        </button>
        {message && <p className="message">{message}</p>}
        </div>
        <div className="column seller-section">
          <h2 className="title-sell">Your Orders</h2>
          <table className="sell-table">
            <thead>
              <tr>
                <th>Seller</th>
                <th>Qty</th>
                <th>Price (INR)</th>
                <th>Time</th>
                <th>Status</th>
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
                    <button className="buy-button" onClick={() => handleCancelSell(order)}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        </div>
      </div>
  );
};
export default SellTokens;
