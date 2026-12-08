import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./TokenStatistics.css"
import Header from "../components/Header";
const TokenStatistics =()=>{
   const[stats,setStats]=useState({
      totalSupply:0,
      reservedTokens:0,
      circulatingSupply:0,
      tokenPrice:0,
      marketCap:0,
      holders:0,
      lastUpdated:0
   });
   useEffect(()=>{
    const fetchStats=async()=>{
        try{
            const res=await fetch("http://localhost:5001/tokens-stats");
            const data=await res.json();
            setStats(data);
        }catch(error){
            console.log("Error fetching data:",error);
        }
    };
    fetchStats();
    const interval=setInterval(fetchStats,10000);
    return ()=>clearInterval(interval);
   },[]);
   if(!stats) return <p>Loading...</p>
   return(
    <div>
        <Header/>
    <div className="token-statistics-container">
        <h1 className="title">Token Statistics</h1>
        <div className="grid-container">
            <div className="card total-tokens">
                <h2>Total Tokens</h2>
                <p className="value">{(stats.totalSupply??0).toLocaleString()} SLR</p>
            </div>
            <div className="card circulating-tokens">
                <h2>Tokens in Circulation</h2>
                <p className="value">{(stats.circulatingSupply??0).toLocaleString()} SLR</p>
            </div>
            <div className="card reserved-tokens">
                <h2>Reserved Tokens</h2>
                <p className="value">{(stats.reservedTokens??0).toLocaleString()} SLR</p>
            </div>
            <div className="card reserved-tokens">
          <h2>Current price</h2>
          <p className="value">{(stats.tokenPrice??0).toLocaleString()} INR</p>
        </div>
        <div className="card reserved-tokens">
            <h2>Market capital</h2>
            <p className="value">{(stats.marketCap??0).toLocaleString()} INR</p>
        </div>
        <div className="card holders">
            <h2>Active holders</h2>
            <p className="value">{(stats.holders??0).toLocaleString()}</p>
        </div>
        <div className="update-time"><strong>Last update:{(stats.lastUpdated)}</strong></div>
        </div>
    </div>
    </div>
   );
};
export default TokenStatistics;