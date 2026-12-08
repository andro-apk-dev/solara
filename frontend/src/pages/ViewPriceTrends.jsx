import React, { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { dbase } from "../firebaseConfig";
import Header from "../components/Header";
import "./ViewPriceTrends.css"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./ViewPriceTrends.css";

const ViewPriceTrends = () => {
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch("http://localhost:5001/prices");
        const data = await response.json();
        console.log(data);
        setPrices(data);
      } catch (error) {
        console.error("Error fetching prices:", error);
      }
    };
    fetchPrices();
    const interval=setInterval(fetchPrices,10000);
    return ()=>clearInterval(interval);
  }, []);

  return (
    <div>
      <Header />
      <div className="price-trends-container">
        <h1 className="title">📈 Price Trends</h1>

        {prices.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={prices}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#00c49f"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="no-data">No price data available</p>
        )}
      </div>
    </div>
  );
};

export default ViewPriceTrends;
