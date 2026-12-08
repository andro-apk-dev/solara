import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  or,
  doc,
  getDoc,
} from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import "./EnergyDashboard.css";

const COLORS = ["#0088FE", "#FF8042", "#00C49F"];

const EnergyStatus = () => {
  const [walletAddress, setWalletAddress] = useState("");
  const [energyData, setEnergyData] = useState([]);
  const [summary, setSummary] = useState({
    bought: 0,
    sold: 0,
    remaining: 0,
  });

  const auth = getAuth();

  //  Fetch wallet address from Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(dbase, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          setWalletAddress(data.walletAddress || "");
        }
      } else {
        setWalletAddress("");
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch transactions for current wallet
  useEffect(() => {
    const fetchEnergyTransactions = async () => {
      try {
        const q = query(
          collection(dbase, "energytransactions"),
          or(
            where("buyer", "==", walletAddress),
            where("seller", "==", walletAddress)
          )
        );

        const querySnapshot = await getDocs(q);
        let transactions = [];
        let bought = 0,
          sold = 0;

        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          transactions.push({ id: docSnap.id, ...data });

          if (data.type?.toLowerCase() === "buy") {
            bought += Number(data.units || 0);
          } else if (data.type?.toLowerCase() === "sell") {
            sold += Number(data.units || 0);
          }
        });

        const remaining = bought - sold;

        setEnergyData(transactions);
        setSummary({ bought, sold, remaining });
      } catch (error) {
        console.error("Error fetching energy transactions:", error);
      }
    };

    if (walletAddress) {
      fetchEnergyTransactions();
    }
  }, [walletAddress]);

  const chartData = [
    { name: "Bought", value: summary.bought },
    { name: "Sold", value: summary.sold },
    { name: "Remaining", value: summary.remaining },
  ];

  return (
    <div>
      <Header />
      <div className="energy-container">
        <h1 className="title">Energy Status</h1>

        {/* Summary */}
        <div className="summary-box">
          <p>🔋 Total Bought: {summary.bought} Units</p>
          <p>⚡ Total Sold: {summary.sold} Units</p>
          <p>💡 Remaining: {summary.remaining} Units</p>
        </div>

        {/* Pie Chart */}
        <div className="chart-container">
            <ResponsiveContainer width="100%" height={350}>
          <PieChart width={300} height={300}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction History Table */}
        <table className="energy-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Energy</th>
              <th>Units</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {energyData.length > 0 ? (
              energyData.map((tx) => (
                <tr key={tx.id}>
                  <td>
                    {tx.date
                      ? tx.date
                      : "N/A"}
                  </td>
                  <td className={tx.type?.toLowerCase() === "buy" ? "buy" : "sell"}>
                    {tx.type}
                  </td>
                  <td>{tx.energyType}</td>
                  <td>{tx.units || 0}</td>
                  <td>{tx.status || "N/A"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-data">
                  No transactions available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EnergyStatus;
