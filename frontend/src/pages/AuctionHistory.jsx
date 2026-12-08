import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, getDoc,or,setDoc, serverTimestamp } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import "./AuctionHistory.css";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { data } from "react-router-dom";
const auth=getAuth();
const AuctionHistory = () => {
  const [participatedAuctions, setParticipatedAuctions] = useState([]);
  const [enlistedAuctions, setEnlistedAuctions] = useState([]);
  const [walletAddress,setWalletAddress]=useState(null);
  const [bidderPrivetKey,setBidderPrivteKey]=useState(null);
  const [bidderEmail,setBidderEmail]=useState(null);
  const [uid,setUserID]=useState(null);
  useEffect(() => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          const userDocRef = doc(dbase, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            setWalletAddress(data.walletAddress || "");
            setBidderEmail(data.email||"");
            setBidderPrivteKey(data.encryptedPrivateKey || "");
            setUserID(user.uid || "");
          }
        } else {
          setWalletAddress("");
          setUserID("");
        }
      });
      return () => unsubscribe();
    }, []);
  
  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        // Auctions where user participated as a bidder
        const q1 = query(
          collection(dbase, "bids"),
          where("bidderId", "==", uid)
        );
        const q1Snap = await getDocs(q1);
        let participated = [];
        q1Snap.forEach((doc) => {
          participated.push({ id: doc.id, ...doc.data() });
        });

        // Auctions where user enlisted units (as a seller)
        const q2 = query(
          collection(dbase, "bids"),
          or(
          where("sellerid", "==", uid),
          where("sellerid","==",walletAddress),
          ),
        );
        const q2Snap = await getDocs(q2);
        let enlisted = [];
        q2Snap.forEach((doc) => {
          enlisted.push({ id: doc.id, ...doc.data() });
        });
        console.log(participated,enlisted);
        setParticipatedAuctions(participated);
        setEnlistedAuctions(enlisted);
      } catch (err) {
        console.error("Error fetching auctions:", err);
      }
    };

    if (walletAddress) fetchAuctions();
  }, [walletAddress]);

  const orderPlace=async(order)=>{
      /*bidderWalletAddress:walletAddress,
      sellerWalletAddress:order.seller,*/
      //const {senderAddress,senderPrivateKey,email,receiverAddress,tokens}=req.body;
      try{
          const res =await fetch("http://localhost:5001/transfer-tokens",{
            method:"POST",
            headers:{"Content-Type":"applictaion/json"},
            body:JSON.stringify({
              senderAddress:order.bidderWalletAddress ,
              senderPrivateKey:order.bidderPrivateKey,
              email:bidderEmail+"_solara_key",
              receiverAddress:order.walletAddress,
              tokens:Number(order.tokens)
            }),
          });
          const data=await res.json();
          if(data.sucess){
            await setDoc(doc(dbase,"bids",order.id),{
              status: "placed",
              bidreciver:order.bidderWalletAddress,
              orderPlaceDate:serverTimestamp(),
            });
            alert(`Sucessfully order ${order.id} placed`);
            
          }else{
            alert("Error to place the order:",data.error);
          }
      }catch(error){
        alert("Error:",data.error);
      }
  };

  return (
    <div>
      <Header />
      <div className="auction-history-container">
        <h1 className="title">🏷️ Auction History</h1>

        <div className="auction-grid">
          {/* Left Side  */}
          <div className="auction-box">
            <h2>📥 Participated Auctions</h2>
            <table className="auction-table">
              <thead>
                <tr>
                  <th>Auction ID</th>
                  <th>Units</th>
                  <th>Your Bid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {participatedAuctions.length > 0 ? (
                  participatedAuctions.map((auction) => {
                    return (
                      <tr key={auction.id}>
                        <td>{auction.auctionId}</td>
                        <td>{auction.units} Units</td>
                        <td>{auction.bidTokens ? auction.bidTokens : "-"}</td>
                        <td>{auction.status}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="no-data">
                      No auctions participated
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Right Side - Enlisted */}
          <div className="auction-box">
            <h2>📤 Your Enlisted Auctions</h2>
            <table className="auction-table">
              <thead>
                <tr>
                  <th>Auction ID</th>
                  <th>Units</th>
                  <th>Highest Bid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enlistedAuctions.length > 0 ? (
                  enlistedAuctions.map((auction) => {
                    const highestBid = auction.bids?.length
                      ? Math.max(...auction.bids.map((b) => b.bidTokens))
                      : "-";
                    return (
                      <tr key={auction.id}>
                        <td>{auction.auctionId}</td>
                        <td>{auction.units} Units</td>
                        <td>{highestBid}</td>
                        <td>{auction.status}</td>
                        <td>
                          <button onClick={()=>{
                            orderPlace(auction)
                          }}>
                            Order place
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="no-data">
                      No auctions enlisted
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionHistory;
