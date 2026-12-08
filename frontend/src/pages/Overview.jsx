import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { dbase } from '../firebaseConfig';
import { doc,getDocs,onSnapshot,collection, query, orderBy } from 'firebase/firestore';
import './Overview.css';
import { getEnergyData } from '../utils/energyData';
//import SolaraTokenABI from '../abis/SolaraToken.json';
//import contractConfig from '../config/contractAddress.json';

import {
    LineChart,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Area,
    ResponsiveContainer,
    Line,
    BarChart,
    Bar,
    Tooltip,
    Legend
} from 'recharts';
//const contractAddress=contractConfig.contractAddress;
const Overview=()=>{
    const [totalTokens,setTotalTokens]=useState(null);
    const[circulatingSupply,setCirculatingSupply]=useState(null);
    const [energyDataSet,setEnergyDataSet]=useState([])
    const[users,setTotalUsers]=useState(0);
    const[energy,setEnergyData]=useState(getEnergyData());
    const[production,setProduction]=useState([]);
    const[sourceMix,setSourceData]=useState(null);
    const[activities,setActivities]=useState([]);
     useEffect(()=>{
        fetchTokenData();
        //subscribeEnergyData();
        totalUsers();
     },[]);
     const fetchTokenData=async()=>{
        console.log('Call fetch Token')
        try{
            const res=await fetch("http://127.0.0.1:5001/token-stats");
            const data=await res.json();
            setTotalTokens(data.totalSupply);
            setCirculatingSupply(data.circulatingSupply);
        }catch(error){
            console.log(error);
            console.error('Error fetching token ',error);
        }
     };
    useEffect(()=>{
        const interval=setInterval(()=>{
            const newEnergy=getEnergyData();
            setEnergyData(newEnergy);
            setEnergyDataSet((prevData)=>{
                const updateData=[
                    ...prevData,
                    {
                        hour: newEnergy.hour || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        production: newEnergy.production,
                        consumption: newEnergy.consumption,
                    },
                ];
                return updateData.slice(-10);
            });
            setProduction(newEnergy.productionBreakdown);
        },10000);

        return ()=> clearInterval(interval);
    },[]);
     const totalUsers=async()=>{
        try{
            const userCollections=collection(dbase,"users");
            const snapShot=await getDocs(userCollections);
            console.log(snapShot.size);
            const totalUsers=snapShot.size;
            setTotalUsers(totalUsers);
        }catch(error){
            console.log('Error :',error);
            setTotalUsers(0);
        }

     }
    useEffect(()=>{
        const q=query(
            collection(dbase,"activities"),
            orderBy("timestamp","desc")
        );
        const unsubscriber=onSnapshot(q,(snapShot)=>{
            const activityList=snapShot.docs.map((doc)=>({
                id:doc.id,
                ...doc.data(),
            }));
            setActivities(activityList);
        });
        return ()=>unsubscriber();
    },[]);

    return(
    <div className='overview-page'>
        <Header/>
        <div className='overview-container'>
            {}
            <div className='metrics-grid'>
                <div className='metric-card cyan-glow'>
                    <h3>Current production</h3>
                    <div className='metric-value'>{energy.production}<span>kW</span></div>
                    <div className='metric-trend positive'>↑ 12%</div>
                </div>
                <div className='metric-card purple-glow'>
                    <h3>Energy Consumption</h3>
                    <div className='metric-value'>{energy.consumption}<span>kW</span></div>
                    <div className='metric-trend negative'>↓ 5%</div>
                </div>
                <div className='metric-card gradient-glow'>
                    <h3>Total Tokens</h3>
                    <div className='metric-value'>{totalTokens!==null?`${totalTokens}SLR`:"Loading.."}</div>
                    <div className='metric-trend positive'>↑ 8%</div>
                </div>
                <div className='metric-card gradient-glow'>
                    <h3>Circulating Supply</h3>
                    <div className='metric-value'>{circulatingSupply!==null?`${circulatingSupply}SLR`:"Loading.."}</div>
                    <div className='metric-trend positive'>↑ 8%</div>
                </div>
                <div className='metric-card gradient-glow'>
                    <h3>Users</h3>
                    <div className='metric-value'>{users}</div>
                    <div className='metric-trend positive'>↑ 3%</div>
                </div>
            </div>
             {/* Section 2: Energy Flow Visualization */}
             <div className='chart-grid'>
             <div className='chart-container'>
             <h2>Energy Production vs Consumption</h2>
                <ResponsiveContainer width="100%" height={400}>
                <LineChart
                data={energyDataSet}
                >
                    <defs>
                        <linearGradient id="productionGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00ffff" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#00ffff" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="consumptionGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ff00ff" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ff00ff" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="hour" stroke="#fff"/>
                    <YAxis stroke="#fff"/>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a"/>
                    <Line
                     type="monotone"
                     dataKey="production"
                     stroke="#00ffff"
                     fill="url(#productionGrad)"
                     />
                    <Line   
                      type="monotone"
                      dataKey="consumption"
                      stroke="#ff00ff"
                      fill="url(#consumptionGrad)" />
                    </LineChart>
                </ResponsiveContainer>
                </div>
                <div className='chart-container'>
                <h3>Energy Chart</h3>
                    <ResponsiveContainer width="100%" height={300}>
                    <BarChart 
                    data={production}
                    margin={{top:20, right:30,left:0,bottom:5}}
                    >
                        <CartesianGrid strokeDasharray="3 3"/>
                        <XAxis dataKey="name"/>
                        <YAxis label={{value:'kWh',angle:-90,poisition:'insideleft'}}/>
                        <Tooltip/>
                        <Legend/>
                        <Bar dataKey="value" fill="#82ca9d"/>
                    </BarChart>
                    </ResponsiveContainer>
                </div>
             </div>
             {/* Section 3: Quick Actions & Status */}
             <div className="status-grid">
                <div className="recent-activity neon-box">
                    <h3>Recent Activity</h3>
                    <ul>
                        {activities.map((activity)=>(
                            <li key={activity.id}>
                                {activity.text}
                                <br/>
                                <small>{new Date(activity.timestamp.seconds*1000).toLocaleTimeString()}</small>
                            </li>
                        ))}
                    </ul>
                </div>
             </div>
        </div>
    </div>
    );
}
export default Overview;