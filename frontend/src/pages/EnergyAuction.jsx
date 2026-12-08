import React, { useEffect, useState } from "react";
import { getFirestore, collection, onSnapshot,getDoc, addDoc, doc, deleteDoc, query, where, count ,serverTimestamp} from "firebase/firestore";
import { getAuth,onAuthStateChanged } from "firebase/auth";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import './EnergyAuction.css';
const EnergyAuction = () => {
    const asArray = (x) => (Array.isArray(x) ? x : x ? [x] : []);
    const rowsPerPage = 10;
    const [currentPageUser, setCurrentPageUser] = useState(1);
    const [currentPageOthers, setCurrentPageOthers] = useState(1);
    const INIT_TRADES = { others: [], activeuser: [] };
    const [bidTokens,setBidTokens]=useState(0);
    const VALID=new Set(["Solar","Wind","Hydro"]);
    const [trades, setTrades] = useState(INIT_TRADES);
    const [dialoge,setDialoge]=useState(false);
    const [dialogeItem,setDialogeItem]=useState(null);
    const[usedGrouped,setUsedGroup]=useState([]);
    const[energyTypes]=useState(["Solar","Wind","Hydro"]);
    const [type,setType]=useState([]);// user available energy credits
    const [sellOrders, setSellOrders] = useState([]); // active sell orders
    const [selectedType, setSelectedType] = useState("");
    const [amount, setAmount] = useState(0);
    const [tokens,setTokens]=useState(0);
    const[uid,setUid]=useState("");
    const [loading, setLoading] = useState(false);
    const[startTime,setStartTime]=useState("");
    const[endTime,setEndTime]=useState("");
    const [userData,setUserData]=useState(null);
    const [walletAddress,setWalletAddress]=useState(null);
    const [walletPrivateKey,setWalletPrivateKey]=useState(null);
    const[email,setBidderEmail]=useState(null);
    const auth=getAuth();
    const firestore=getFirestore();
    //  Fetch user energy credits from Firestore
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
                      setBidderEmail(userDoc.data().email);
                      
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
      console.log(uid);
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

    //  Fetch active sell orders 
    useEffect(() => {
        const fetchData = async () => {
          const res_user=await fetch("http://localhost:5001/get-energy-auction",{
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
                        if (!update.activeuser.some((o) => o.id === order.id)) {
                            update.activeuser.push(order);
                        } 
                    });
                    return update;
                  });
            }
      
          }

          const res = await fetch("http://localhost:5001/auctions-energy-list");
          const data = await res.json();
          if(data.success){
          const order=data.order;
          
          setTrades((prev) => {
            const update = { ...prev };
            const exists = update.others.some((o) => o.id === order.id);
            if (!exists) {
            update.others.push(order);
          }
          return update;
        });
          
    
        }else{
          console.log('Error fetching data:',data.error);
        }
      };
        
        fetchData(); // initial
        const interval = setInterval(fetchData, 50000);
    
        return () => clearInterval(interval);
      }, [walletAddress]);
  
  //  Handle Sell Order

  const handleSell = async () => {
    if (!selectedType || !amount || !tokens) return alert("Please fill all fields");
    
    if((type[selectedType] || 0)-(usedGrouped[selectedType] || 0)<amount || tokens<=0) return alert("Inseffucient please fill amount or tokens");
    if(!walletAddress) return alert(`Invalid wallet address`);

    setLoading(true);
    try {
         
          const res= await fetch("http://localhost:5001/add-to-energy-auctions",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            sellerid:uid,
            walletAddress:userData.walletAddress,
            walletPrivateKey:walletPrivateKey,
            email:email,
            units:amount,
            energytype:selectedType,
            tokens:tokens,
            auctionStart:startTime,
            auctionEnd:endTime
          })
        });

      const data=await res.json();
      if(data.success){
        alert(`Add to sell units`);
        const order=data.order;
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
useEffect(() => {
  const total = Math.max(1, Math.ceil(asArray(trades.others).length / rowsPerPage));
  setCurrentPageOthers((p) => Math.min(p, total));
}, [trades.others, rowsPerPage]);

useEffect(() => {
  const total = Math.max(1, Math.ceil(asArray(trades.activeuser).length / rowsPerPage));
  setCurrentPageUser((p) => Math.min(p, total));
}, [trades.activeuser, rowsPerPage]);
  //  Cancel Order
  const cancelOrder = async (order) => {
    try {
      const res=await fetch("http://localhost:5001/cancelled-energy-auctions",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          id:order.id
        })
      });
      const data=await res.json();
      if(data.success){
        setTrades((prev)=>({
          ...prev,
          activeuser:prev.activeuser.filter((o)=>o.id!==order.id)
        })
      );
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
       setStartTime("");
       setEndTime("");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to cancel order");
    }
  };
  const placebid=async(order)=>{
    if(!userData){
      alert('Please sign in');
      return;
    }
    setDialogeItem(order);
    setDialoge(true);
  };
  const orderPlace=async(order)=>{
    
    try {
    
    if(!bidTokens || Number(bidTokens)<=0 || Number(bidTokens)<=Number(order.tokens)) return alert('Enter the valid tokens amount or more than base tokens'); 
    if(!walletAddress) return alert(`Invalid wallet address`);
    let currntTime=new Date().toLocaleString();
    if(currntTime>order.endTime){
      alert(`Bid time is over try.`);
      setDialoge(false);
      setDialogeItem(null);
      return;
    }
    const bidData = {
      auctionId: order.id,
      energyType: order.energyType,
      units:order.units,
      tokens:order.tokens,
      bidTokens: Number(bidTokens),
      bidderId: uid, 
      bidderWalletAddress:walletAddress,
      bidderPrivateKey:walletPrivateKey,
      bidderEmail:email,
      sellerWalletAddress:order.seller,
      sellerid:order.sellerid,
      startTime: order.auctionStart,
      endTime: order.auctionEnd,
      createdAt: serverTimestamp(),
      status: "pending"
    };
    await addDoc(collection(dbase, "bids"), bidData);

    alert(`You placed a bid of ${bidTokens} SLR for ${order.energyType}`);

     setDialoge(false);
     setDialogeItem(null);
     setBidTokens("");
     setStartTime("");
     setEndTime("");
  }catch(error){
    console.error("Error to placing bid:",error);
    alert(`Failed to place the bid. Try again`);
  }

  }
  const activeOrders = trades.activeuser || [{}];
  const otherOrders = trades.others || [{}];
  const indexOfLastUserRow = currentPageUser * rowsPerPage;
  const indexOfFirstUserRow = indexOfLastUserRow - rowsPerPage;
  const currentUserRows = activeOrders.slice(indexOfFirstUserRow, indexOfLastUserRow);
  const totalUserPages = Math.ceil(activeOrders.length / rowsPerPage);

  const indexOfLastOtherRow = currentPageOthers * rowsPerPage;
  const indexOfFirstOtherRow = indexOfLastOtherRow - rowsPerPage;
  const currentOtherRows = otherOrders.slice(indexOfFirstOtherRow, indexOfLastOtherRow);
  const totalOtherPages = Math.ceil(otherOrders.length / rowsPerPage);
  return (
    <div>
     <Header/>
    <div className="energy-auction-container">
    <div >
      <div>
       <h1 className="energy-auction-page-title">Auction Energy</h1>
       <div className="energy-auction-card">
       <table className="energy-container-table">
        <tbody>
          <tr>
            <td><label className="format">Solar: {(type.Solar || 0) - (usedGrouped.Solar || 0)} Units</label></td>
            <td><label className="format">Wind: {(type.Wind || 0) - (usedGrouped.Wind || 0)} Units</label></td>
            <td><label className="format">Hydro: {(type.Hydro || 0) - (usedGrouped.Hydro || 0)} Units</label></td>
          </tr>
        </tbody>
       </table>
       <table className="auction-energy-table">
        <tbody>
          <tr>
            <td><label className="format">Energy Type</label></td>
            <td><label className="format">Units</label></td>
            <td><label className="format">Amount (tokens)</label></td>
            <td><label className="format">Start time</label></td>
            <td><label className="format">End time</label></td>
            <td><label className="format">Auction</label></td>
          </tr>
          <tr>
            <td><select className="select-type" value={selectedType} onChange={(e) => { const t=e.target.value;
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
        </td>
        <td><input type="number" placeholder="Enter units" value={amount} onChange={(e) => setAmount(e.target.value)}/></td>
        <td><input type="number" placeholder="Enter tokens" value={tokens} onChange={(e) => setTokens(e.target.value)}/> </td>
        <td><input type="datetime-local" placeholder="Set Start time" value={startTime} onChange={(e) => setStartTime(e.target.value)}/> </td>
        <td><input type="datetime-local" placeholder="Start End Time" value={endTime} onChange={(e) => setEndTime(e.target.value)}/> </td>  
        <td><button className="auction-energy-btn" onClick={handleSell} disabled={loading}> {loading ? "Processing..." : "Auction"} </button></td>
        </tr>
        </tbody>
        </table>
      </div>
      </div>
      {/* Right: Active Orders Table */}
      <div className="auction-table-container">
      <div className="auction-section">
        <h2>Active Auctions</h2>
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Energy Type</th>
              <th>Auction(Units)</th>
              <th>Price(Tokens)</th>
              <th>Start time</th>
              <th>End time</th>
              <th>Status</th>
              <th>Cancel</th>
            </tr>
          </thead>
          <tbody>
            {currentOtherRows.length > 0 ? (
              currentOtherRows.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.energyType}</td>
                  <td>{order.units}</td>
                  <td>{order.tokens} SLR</td>
                  <td>{order.auctionStart?new Date(order.auctionStart).toLocaleString():"-"}</td>
                  <td>{order.auctionEnd?new Date(order.auctionEnd).toLocaleString():"-"}</td>
                  <td>{order.status}</td>
                  <td >
                    <button
                      className="table-btn"
                      onClick={() => placebid(order)}
                    >
                      Place Bid
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  No active orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* Pagination */}
            <div className="pagination">
              <button onClick={() => setCurrentPageOthers((p) => Math.max(p - 1, 1))} disabled={currentPageOthers === 1}>
                &lt;
              </button>
              {[...Array(totalOtherPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPageOthers(i + 1)}
                  className={currentPageOthers === i + 1 ? "active-page" : ""}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPageOthers((p) => Math.min(p + 1, totalOtherPages))}
                disabled={currentPageOthers === totalOtherPages}
              >
                &gt;
              </button>
              </div>
      </div>
      <div className="auction-section">
        <h2>Your Auctions</h2>
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Energy Type</th>
              <th>Auction(Units)</th>
              <th>Price(Tokens)</th>
              <th>Start time</th>
              <th>End time</th>
              <th>Status</th>
              <th>Cancel</th>
            </tr>
          </thead>
          <tbody>
            {currentUserRows.length > 0 ? (
              currentUserRows.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.energyType}</td>
                  <td>{order.units}</td>
                  <td>{order.tokens} SLR</td>
                  <td>{order.auctionStart?new Date(order.auctionStart).toLocaleString():"-"}</td>
                  <td>{order.auctionEnd?new Date(order.auctionEnd).toLocaleString():"-"}</td>
                  <td>{order.status}</td>
                  <td >
                    <button
                      className="table-btn"
                      onClick={() => cancelOrder(order)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  No active orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* Pagination */}
            <div className="pagination">
              <button onClick={() => setCurrentPageUser((p) => Math.max(p - 1, 1))} disabled={currentPageUser === 1}>
                &lt;
              </button>
              {[...Array(totalUserPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPageUser(i + 1)}
                  className={currentPageUser === i + 1 ? "active-page" : ""}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPageUser((p) => Math.min(p + 1, totalUserPages))}
                disabled={currentUserRows === totalUserPages}
              >
                &gt;
              </button>
              </div>
      </div>
    </div>
    </div>
    </div>
      {dialoge && dialogeItem && (
  <div className="dialog-overlay">
    <div className="dialog-box">
      <h3>Place Your Bid</h3>
      <p><strong>Energy Type:</strong> {dialogeItem.energyType}</p>
      <p><strong>Units:</strong> {dialogeItem.units}</p>
      <p><strong>Base Price:</strong> {dialogeItem.tokens} SLR</p>
      <p><strong>Start:</strong> {new Date(dialogeItem.auctionStart).toLocaleString()}</p>
      <p><strong>End:</strong> {new Date(dialogeItem.auctionEnd).toLocaleString()}</p>

      <input
        type="number"
        placeholder="Enter your bid price"
        value={bidTokens}
        onChange={(e) => setBidTokens(e.target.value)}
      />

      <div className="dialog-actions">
        <button
          onClick={() => {
            orderPlace(dialogeItem);
          }}
        >
          Submit
        </button>
        <button onClick={() => { setDialoge(false); setDialogeItem(null); }}>
          Cancel
        </button>
      </div>
    </div>
  </div>
  )}

    </div>
  );
};

export default EnergyAuction;
