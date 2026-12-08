import React, { useEffect, useState } from "react";
import './TokensWallet.css';
import Header from "../components/Header";
const TokensWallet =()=>{
    const [wallet,setWallet]=useState({
        tokens:[
            {name:"Solara",symbol:"SOLA",balance:10000,price:1.2},
        ],
        transaction:[
            {date:"2025-02-01",type:"Received",amount:200,status:"Completed"},
            {date:"2025-02-03",type:"Sent",amount:50,status:"Pending"},
            {date:"2025-02-03",type:"Received",amount:150,status:"Completed"}
        ],
    });
    useEffect(()=>{
        const interval=setInterval(()=>{
            console.log("Updating Solara token..");
            setWallet((prevWallet)=>({
                ...prevWallet,
                tokens:prevWallet.tokens.map((token)=>({
                    ...token,
                    price:(token.price*(1+Math.random()-0.5)*0.02).toFixed(2),
                })),
            }));
        },15000);
        return ()=>clearInterval(interval);
    },[]);

    return (
        <div>
            <Header/>
            <div className="wallet-container">
                <h1 className="title">Solara Token Wallet</h1>
                <div className="tokens-list">
                    {wallet.tokens.map((token,index)=>(
                        <div key={index} className="token-card">
                            <h2>{token.name}({token.symbol})</h2>
                            <p>Balance:{token.balance}{token.symbol}</p>
                            <p>Price:${token.price}USD</p>
                            <p>Total Value:${(token.balance*token.price).toFixed(2)}USD</p>
                        </div>
                    ))}
                </div>
                <h2 className="trasaction-title">Recent Transaction</h2>
                <table className="transaction-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {wallet.transaction.length>0?(
                            wallet.transaction.map((tx,index)=>(
                                <tr key={index}>
                                    <td>{new Date(tx.date).toLocaleDateString()}</td>
                                    <td className={tx.type==="Received"?"received":"sent"}>{tx.type}</td>
                                    <td>{tx.amount}</td>
                                    <td className={tx.status==="Completed"?"completed":"pendind"}>{tx.status}</td>
                                </tr>
                            ))
                        ):(
                            <tr>
                                <td colSpan="4" className="no-data">No transaction found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
};
export default TokensWallet