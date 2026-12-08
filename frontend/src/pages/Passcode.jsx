import React, { useEffect, useRef, useState } from "react";
import { useParams,useNavigate,useLocation } from "react-router-dom";
import { getDoc,doc,updateDoc } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
import { ethers,BrowserProvider } from "ethers";
import CryptoJS from "crypto-js";
import axios from "axios";
import "./Passcode.css";
import sendEmail from "../utils/sendEmail";
const PasscodePage=()=>{
    const {userId}=useParams();
    const navigate=useNavigate();
    const location=useLocation()
    const[passcode,setPasscode]=useState("");
    const[error,setError]=useState("");
    const[timeLeft,setTimeLeft]=useState(0);
    const[resendDisabled,setResendDisable]=useState(false);
    useEffect(()=>{
        const fetchPasscodeExpiry=async()=>{
            try{
                const userRef=doc(dbase,"users",userId);
                const userSnap=await getDoc(userRef);
                if(userSnap.exists()){
                    const userData=userSnap.data();
                    const expiry = userData.passcodeExpiry;
                    if(expiry){
                        const expiryTime = expiry.toDate?.() || new Date(expiry); // handles Firestore Timestamp or Date
                        const remainingTime = Math.max(0, Math.floor((expiryTime - new Date()) / 1000));
                        setTimeLeft(remainingTime);
                        if(remainingTime===0){
                            setError("Passcode expired. Request a new one.");
                        }
                    }else{
                        setTimeLeft(0);
                        setError("Passcode expired or not found.");
                    }
                }
            }catch(error){
                console.error("Error fetching passcode expiry:",error); 
            }
        }; 
        fetchPasscodeExpiry();
        const inteval=setInterval(()=>{
            setTimeLeft((prevTime)=>(prevTime>0?prevTime-1:0));
        },1000);
        return()=>clearInterval(inteval);
    },[userId]);
        const handleSubmit=async(e)=>{
            e.preventDefault();
            setError("");
            if (timeLeft === 0) {
                setError("Passcode expired. Please request a new one.");
                return;
            }
            try{
                const userRef=doc(dbase,"users",userId);
                const userSnap=await getDoc(userRef);
                if(!userSnap.exists()){
                    setError("User not found");
                    return;
                }
                const userData=userSnap.data();
                const storePasscode=userData.passcode;
                const expiryTime=userData.passcodeExpiry.toDate?.() || new Date(userData.passcodeExpiry);
                if(new Date()>expiryTime){
                    setError("Passcode has expired. Please request a new one.");
                    return;
                }
                if(storePasscode===passcode){

                    const wallet=ethers.Wallet.createRandom();
                    const walletAddress=wallet.address;
                    const privateKey=wallet.privateKey;
                    const encryptionKey=userData.email+"_solara_key";
                    const encryptedPrivateKey=CryptoJS.AES.encrypt(privateKey,encryptionKey).toString();

                    await updateDoc(userRef, {
                        passcode: null,
                        passcodeExpiry: null,
                        walletAddress,
                        encryptedPrivateKey,
                        walletCreatedAt: new Date(),
                    });
                    await sendTokensToUser(walletAddress);

                    alert("Passcode verified. Wallet created. 10 tokens sent.");
                    navigate(`/profile-update`);
                }else{  
                    setError("Invalid passcode. Please try again");
                }
        }catch(error){
            console.error("Error verifying passcode:", error);
            setError("Something went wrong. Try again."+error);
        }
    };
    const resendPasscode=async()=>{
        setResendDisable(true);
        setTimeout(()=>setResendDisable(false),30000);
        try{
            const newPasscode=Math.floor(100000+Math.random()*900000).toString();
            const expiryTime=new Date();
            expiryTime.setMinutes(expiryTime.getMinutes()+10);
            const useRef=doc(dbase,"users",userId);
            await updateDoc(useRef,{passcode:newPasscode,passcodeExpiry:expiryTime});
            const userSnap=await getDoc(useRef);
            const email=userSnap.data().email;
            const fullname=userSnap.data().username || "User";
            await sendEmail(email,fullname,newPasscode);
            alert("New passcode sent! Check your email.");
            setTimeLeft(600); 
        }catch(error){
            console.error("Error resending passcode:", error);
            setError("Failed to send passcode. Try again.");
        }
    };
    const sendTokensToUser = async (walletAddress) => {
       
        try {
            const response = await axios.post("http://localhost:5001/send-tokens", {
            recipient: walletAddress,
        });
            console.log("Tokens sent:", response.data.txHash);
        } catch (error) {
            console.error("Failed to send tokens:", error);
        }
    };

    return(
        <div className="passcode-container">
            <div className="passcode-box">
            <h2>Enter Your Passcode</h2>
            <div className="passcode-timer">
            <span className="timer-label">Passcode:</span>
            <span className="timer-value">
                 {timeLeft > 0 ? `${Math.floor(timeLeft / 60)}m ${timeLeft % 60}s` : "Expired"}
            </span>
            </div>
            <form onSubmit={handleSubmit}
            onKeyDown={(e) => {
            if (e.key === "Enter" && timeLeft === 0) e.preventDefault();
          }}>
            <input 
                    type="text" 
                    placeholder="Enter Passcode"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    required
                />
                <button type="submit" className={timeLeft === 0 ? "disabled-btn" : ""}
                disabled={timeLeft === 0}>Verify</button>
            </form>
            {error && <p className="error">{error}</p>}
            <button onClick={resendPasscode} disabled={resendDisabled}>
                {resendDisabled ? "Wait 30s to resend" : "Resend"}
            </button>
            </div>
        </div>
    )
};
export default PasscodePage;