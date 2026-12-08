import React, { useEffect, useState } from "react";
import "./Rewards.css";
import Header from "../components/Header";

const Rewards = () => {
  const [tokenPrice, setTokenPrice] = useState(0);
  const [energyConsumption, setEnergyConsumption] = useState(0);
  const [energyProduction, setEnergyProduction] = useState(0);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchRewardsData = async () => {
      try {
        const response = await fetch("http://localhost:5001/rewards"); // match server route
        const data = await response.json();

        setTokenPrice(parseFloat(data.tokenPrice));
        setEnergyConsumption(parseFloat(data.energyConsumption));
        setEnergyProduction(parseFloat(data.energyProduction));
        console.log(data.transactions);
        setTransactions(data.transactions || []);
      } catch (error) {
        console.error("Error fetching rewards data:", error);
      }
    };

    fetchRewardsData();
    const interval = setInterval(fetchRewardsData, 10000); // refresh every 10 sec
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <Header />

      <div className="rewards-container">
        <h1 className="title">Rewards Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid-container">
          <div className="card token-price">
            <h2>Live Token Price</h2>
            <p className="value">{tokenPrice.toFixed(2)} INR</p>
          </div>
          <div className="card energy-consumption">
            <h2>Energy Consumption</h2>
            <p className="value">{energyConsumption.toFixed(0)} Units</p>
          </div>
          <div className="card energy-production">
            <h2>Energy Production</h2>
            <p className="value">{energyProduction.toFixed(0)} Units</p>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="transactions-container">
          <h2>Recent Token Transactions</h2>
          <table className="transactions-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>From</th>
                <th>To</th>
                <th>Amount</th>
                <th>Sender Balance</th>
                <th>Receiver Balance</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.id}</td>
                  <td className="from">{tx.from}</td>
                  <td className="to">{tx.to}</td>
                  <td>{tx.amount}</td>
                  <td>{tx.fromBalance}</td>
                  <td>{tx.toBalance}</td>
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

export default Rewards;
