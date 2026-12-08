import React, { useEffect, useState } from "react";
import "./TransactionHistory.css";
import Header from "../components/Header";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  getFirestore,
  doc,
  getDoc,
  or,
} from "firebase/firestore";
import { dbase } from "../firebaseConfig";

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [walletAddress, setWalletAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  const auth = getAuth();
  const firestore = getFirestore();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Get user's wallet address
        const userDoc = await getDoc(doc(dbase, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const address = data.walletAddress || "";
          setWalletAddress(address);

          if (address) {
            // Listen to transactions where current user is sender OR receiver
            const q = query(
              collection(dbase, "transfertokens"),
              or(
                where("senderwallet", "==", address),
                where("recipientWallet", "==", address)
              )
            );

            const unsubscribeTx = onSnapshot(q, (snapshot) => {
              const txData = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }));
              setTransactions(txData);
              setLoading(false);
            });

            return () => unsubscribeTx();
          }
        }
      } else {
        setWalletAddress(null);
        setTransactions([]);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleDownload = () => {
    if (transactions.length === 0) return;

    const headers = ["Date", "Type", "Amount(SLR)", "From/To", "Status"];
    const rows = transactions.map((tx) => [
      tx.date
        ? new Date(tx.date.seconds * 1000).toLocaleDateString()
        : "N/A",
      tx.recipientWallet === walletAddress ? "Received" : "Sent",
      tx.tokens,
      tx.recipientWallet === walletAddress ? `From: ${tx.senderWallet}` : `To: ${tx.recipientWallet}`,
      tx.status,
    ]);

    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((row) => row.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "transfer_history.csv";
    link.click();
  };

  return (
    <div>
      <Header />
      <div className="history-container">
        <h1 className="title">Transfer History</h1>
        <button className="download-btn" onClick={handleDownload}>
            ⬇️ Download
          </button>
        {loading ? (
          <p className="no-data">Loading...</p>
        ) : (
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount (SLR)</th>
                <th>From / To</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      {tx.transferDate
                        ? new Date(tx.transferDate).toLocaleString()
                        : "N/A"}
                    </td>
                    <td
                      className={
                        tx.recipientWallet === walletAddress ? "received" : "sent"
                      }
                    >
                      {tx.recipientWallet === walletAddress ? "Received" : "Sent"}
                    </td>
                    <td>{tx.tokens} SLR</td>
                    <td>
                      {tx.recipientWallet === walletAddress
                        ? `From: ${tx.senderWallet}`
                        : `To: ${tx.recipientWallet}`}
                    </td>
                    <td
                      className={tx.status === "completed" ? "completed" : "pending"}
                    >
                      {tx.status}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    No transactions available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
