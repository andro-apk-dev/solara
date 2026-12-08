import React, { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, getDoc, collection, query, where, onSnapshot } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import "./MyTokens.css";
import { Cell, Legend, PieChart, ResponsiveContainer, Tooltip,Pie } from "recharts";

const MyTokens = () => {
  const [user, setUser] = useState(null);
  const [walletAddress,setWalletAddress]=useState(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const auth = getAuth();
  const firestore = getFirestore();

  // 🔹 Fetch user data
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (user) {
      setUser(user);

      // Get token balance from Firestore
      const userDoc = await getDoc(doc(firestore, "users", user.uid));
      if (userDoc.exists()) {
        setWalletAddress(userDoc.data().walletAddress || "");
      }

      if (!walletAddress) return;

      // 🔹 Query where user is Buyer
      const qBuyer = query(
        collection(dbase, "transactions"),
        where("buyer", "==", walletAddress),
      );

      // 🔹 Query where user is Seller
      const qSeller = query(
        collection(dbase, "transactions"),
        where("seller", "==", walletAddress),
      );

      const unsubBuyer = onSnapshot(qBuyer, (snapshot) => {
        const buyerData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions((prev) => {
          const merged = [...prev, ...buyerData];
          return Array.from(new Map(merged.map((tx) => [tx.id, tx])).values());
        });
      });

      const unsubSeller = onSnapshot(qSeller, (snapshot) => {
        const sellerData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions((prev) => {
          const merged = [...prev, ...sellerData];
          return Array.from(new Map(merged.map((tx) => [tx.id, tx])).values());
        });
      });
      setLoading(false);
      return () => {
        unsubBuyer();
        unsubSeller();
      };
    } else {
      setUser(null);
      setTransactions([]);
      setLoading(false);
    }
  });

  return () => unsubscribe();
}, [walletAddress]);

useEffect(()=>{
     if (!walletAddress) return;
     const fetchCurrentBalance = async () => {
       try {
         const res = await fetch("http://localhost:5001/get-wallet-balance", {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ walletAddress: walletAddress }),
         });
         const data = await res.json();
         setBalance((data.totaltokens*1).toFixed(0) || 0);
       } catch (error) {
         console.error("❌ Error fetching wallet balance:", error);
       }
     };
 
     fetchCurrentBalance(); // run once immediately
     const interval = setInterval(fetchCurrentBalance, 10000);
 
     return () => clearInterval(interval);
},[walletAddress]);

  return (
    <div>
      <Header />
      <div className="tokens-container">
        <h1 className="page-title">My Tokens</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
          <div className="wallet-balance-section">
            <div className="balance-card">
              <p className="token-balance">Wallet:{walletAddress} </p>
              <p className="token-balance">Current Balance:{balance} SLR</p>
            </div>
            <div className="pie-chart-container">
                <ResponsiveContainer width="100%">
                    <PieChart>
                        <Pie
                            dataKey="value"
                            isAnimationActive={false}
                            data={[
                                {name:"Bought",value:transactions.filter(tx=>tx.buyer===walletAddress).length},
                                 {name:"Sell",value:transactions.filter(tx=>tx.seller===walletAddress).length}
                            ]}
                            cx="50%"
                            cy="50%"
                            outerRadius={70}
                            fill="#8884d8"
                            label>
                                <Cell fill="#82ca9d"/>
                                <Cell fill="#ff7f50"/>
                            </Pie>
                            <Tooltip/>
                            <Legend/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
            </div>
            <div className="transactions-section">
              <h2>Transaction History</h2>
              <div className="table-actions">
                <button onClick={()=>window.print()}>Print</button>
                <button
                    onClick={()=>{
                        const csvContent=
                        "data:text/csv;charset=utf-8,"+
                        ["ID,type,Tokens,Price,Time,Listing date"].join(",")+"\n"+
                        transactions.map((tx) =>
                        `${tx.id},${tx.type},${tx.qty},${tx.price},${tx.date},${
                        tx.createdAt
                        ? new Date(tx.createdAt).toLocaleString()
                        : "N/A"
                        }`
                    )
                    .join("\n");
                    const link = document.createElement("a");
                    link.href = encodeURI(csvContent);
                    link.download = "alltransactions.csv";
                    link.click();
                    }}>
                        Download
                    </button>
              </div>
              {transactions.length > 0 ? (
                <table className="transactions-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Type</th>
                      <th>Tokens</th>
                      <th>Price</th>
                      <th>Time</th>
                      <th>Listing Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.id}</td>
                        <td>{tx.type}</td>
                        <td>{tx.qty}</td>
                        <td>{tx.price}</td>
                        <td>{tx.date}</td>
                        <td>
                          {tx.createdAt
                            ? new Date(tx.createdAt).toLocaleString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No transactions found.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyTokens;
