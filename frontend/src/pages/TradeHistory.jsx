import React, { useEffect, useState } from "react";
import "./TradeHistory.css";
import Header from "../components/Header";
import { dbase } from "../firebaseConfig";  // adjust path to your firebase config
import { getAuth} from "firebase/auth";
import { collection, getDocs, getFirestore, where, onSnapshot, query } from "firebase/firestore";
import {saveAs} from "file-saver";
const TradeHistory = () => {
  const [tradeHistory, setTradeHistory] = useState([]);
  const[userId,setUserid]=useState(null);
  const [filter, setFilter] = useState("All");
  
  useEffect(()=>{
    const auth=getAuth();
    const unsubscribe=auth.onAuthStateChanged(async(user)=>{
        console.log(user.uid);
        if(user){
            setUserid(user.uid);
        }else{
            setUserid(null);
            setTradeHistory([]);
        }
    });
     return ()=>unsubscribe();
  },[]);
  useEffect(() => {
    
    const fetchTrades = async () => {
      try {
            const q=query( collection(dbase, "transactions"),
            where("uid","==",userId)
            );
        const querySnapshot = await getDocs(q);
           
        const trades = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        .filter(trade=>trade.status!=='deleted');
        setTradeHistory(trades);
      } catch (error) {
        console.error("Error fetching trade history:", error);
      }
    };

    fetchTrades();
     const q=query( collection(dbase, "transactions"),
            where("uid","==",userId),
            where("status","not-in",["deleted"])
        );
    //  Real-time updates 
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const trades = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTradeHistory(trades);
    });

    return () => unsubscribe(); // cleanup listener
  }, [userId]);

    const filteredTrades = tradeHistory.filter((trade) => {
    if (filter === "All") return true;
    return trade.type === filter;
  });
  const downloadCSV=(trades)=>{
    if(!trades || trades.length===0) return;
    const headers= "Date,Type,Amount,Price,Status";
    const rows=trades.map(trade=>[
            trade.createdAt,
            trade.status,
            trade.qty,
            trade.price
        ].join(",")).join("\n");
    const csvContent=headers+"\n"+rows;
    const blob=new Blob([csvContent],{type:"text/csv;charset=utf-8;"});
    saveAs(blob,"tradeHistory.csv")
  };
  return (
    <div>
      <Header />
      <div className="trade-history-container">
        <div className="trade-title">Trade History</div>
        <div className="filter-buttons">
          <button className={filter === "All" ? "active" : ""} onClick={() => setFilter("All")}>All</button>
          <button className={filter === "buy" ? "active" : ""} onClick={() => setFilter("buy")}>Buy</button>
          <button className={filter === "sell" ? "active" : ""} onClick={() => setFilter("sell")}>Sell</button>
        </div>
        <label className="downloadcsv" onClick={()=>downloadCSV(filteredTrades)}>Click download</label>
        <table className="trade-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Price</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTrades.length > 0 ? (
              filteredTrades.map((trade, index) => (
                <tr key={trade.id || index}>
                  <td>{trade.createdAt ? new Date(trade.createdAt).toLocaleDateString() : "-"}</td>
                  <td className={trade.type === "buy" ? "buy" : "sell"}>{trade.type}</td>
                  <td>{trade.qty} SLR</td>
                  <td>{Number(trade.price).toFixed(2)}</td>
                  <td className={trade.status === "completed" ? "completed" : "pending"}>
                    {trade.status}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-data">No trade history available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default TradeHistory;