import React, { useEffect, useState } from "react";
import "./UserReports.css";
import Header from "../components/Header";
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const UserReports = () => {
  const [transactionData, setTransactionData] = useState([]);
  const [tokenUsage, setTokenUsage] = useState([]);
  const [userEnergyData, setUserEnergyData] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch("http://localhost:5001/userreports");
        const data = await res.json();
        setTransactionData(data.recentTransactions || []);
        setTokenUsage(data.tokenUsage || []);
        setUserEnergyData(data.userEnergy || []);
      } catch (error) {
        console.error("Error fetching reports:", error);
      }
    };

    fetchReports();
  }, []);

  return (
    <div> <Header />
    <div className="user-reports-container">
     
        <h1 className="title">User Reports</h1>
        <div className="chart-wrapper">
          {/* Token Usage */}
        <div className="chart-container">
          <h2>Token Usage Over Recent Days</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tokenUsage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="tokens" stroke="#FFBB28" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* User Energy Consumption */}
        <div className="chart-container">
          <h2>User Energy Consumption</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={userEnergyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#0088FE" name="Energy (units)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
         </div>
        {/* User Table */}
        <div className="table-container">
          <h2>Recent Transactions</h2>
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Tokens</th>
                <th>Type</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactionData.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.user}</td>
                  <td>{tx.tokens}</td>
                  <td>{tx.type}</td>
                  <td>{tx.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </div>
    </div>
  );
};

export default UserReports;
