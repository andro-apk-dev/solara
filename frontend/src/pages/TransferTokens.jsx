import React, { useEffect, useState } from "react";
import "./TransferTokens.css";
import Header from "../components/Header";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getDoc, getFirestore, doc, collection, where, onSnapshot,query,setDoc } from "firebase/firestore";
import { dbase } from "../firebaseConfig";

const TransferTokens = () => {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [user, setUser] = useState(null);
  const [walletAddress, setWalletAddress] = useState(null);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const[email,setEmail]=useState(null);
  const[privateKey,setPrivateKey]=useState(null);

  const auth = getAuth();
  const firestore = getFirestore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setWalletAddress(data.walletAddress || "");
          setPrivateKey(data.encryptedPrivateKey || "");
          setEmail(data.email || "");
          const transquery=query(
            collection(dbase,"transfertokens"),
            where("sender","==",user.uid),
            );
            const unsubTrans=onSnapshot(transquery,(snapshot)=>{
                const transactionData=snapshot.docs.map((doc)=>({
                    id:doc.id,
                    ...doc.data(),
                }));
                setTransactions((prev)=>{
                    const merged=[...prev,...transactionData];
                    return Array.from(new Map(merged.map((tx)=>[tx.id,tx])).values());
                });
            });
            return ()=>unsubTrans();
       }
      } else {
        setUser(null);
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
         setCurrentBalance((data.totaltokens*1).toFixed(0) || 0);
       } catch (error) {
         console.error("❌ Error fetching wallet balance:", error);
       }
     };
 
     fetchCurrentBalance(); // run once immediately
     const interval = setInterval(fetchCurrentBalance, 10000);
 
     return () => clearInterval(interval);
},[walletAddress]);

  const handleTransfer = async(e) => {
    e.preventDefault();

    if (!recipient || !amount) {
      setStatus("⚠️ Please fill in all fields");
      return;
    }
    if (isNaN(amount) || Number(amount) <= 0 || Number(amount)>Number(currentBalance)) {
      setStatus("⚠️ Invalid token amount");
      return;
    }
    try{
        
        const res=await fetch("http://localhost:5001/transfer-tokens",{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({
         senderAddress:walletAddress,
         senderPrivateKey:privateKey,
         email:email+"_solara_key",
         receiverAddress:recipient,
         tokens:Number(amount)
        }),
    });
    const data=await res.json();
    if(data.success){

        await setDoc(doc(collection(dbase,"transfertokens")),{
                  uid:user.uid,
                  id:data.id,
                  sender:user.uid,
                  senderwallet:walletAddress,
                  recipientWallet:recipient,
                  tokens:amount,
                  txHash:data.txHash,
                  block:data.block,
                  transferDate:Date.now(),
                  senderBalance:data.senderBalance,
                  receiverBalance:data.receiverBalance,
                  type:'transfer',
                  status:'completed'
                });
        alert(`Transfer ${amount} tokens to ${recipient}`);
        setCurrentBalance((prev) => prev - Number(amount));
        setAmount("");
        setRecipient("");
    
    }else{
        alert(`Can not transfer tokens`);
        console.error("Error:",data.error);
    }
 }catch(error){
    console.error("Error:",error);
}
   
};

  return (
    <div>
      <Header />

      <div className="transfer-container">
        {/* Left Column */}
        <div className="transfer-left">
          <h1>Transfer Tokens</h1>
          <p>Current Balance: {currentBalance} SLR</p>
          <form className="transfer-form" onSubmit={handleTransfer}>
            <p>Recipient Address</p>
            <input
              type="text"
              placeholder="Enter the wallet address"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
            />

            <p>Amount (SLR):</p>
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <button type="submit" className="transfer-button">
              Transfer
            </button>
          </form>

          {status && <p className="status-message">{status}</p>}
        </div>

        {/* Right Column */}
        <div className="transfer-right">
          <h2>Transfer History</h2>
          {transactions.length > 0 ? (
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Recipient</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.id}</td>
                    <td>{tx.recipientWallet}</td>
                    <td>{tx.tokens} SLR</td>
                    <td>{new Date(tx.transferDate).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No transfers yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransferTokens;
