import React, { useEffect, useState } from "react";
import './PriceAnalytics.css';
import Header from "../components/Header";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const PriceAnalytics = () => {
  const [priceData, setPriceData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch from backend
  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5001/priceanalytics");
      const data = await res.json();
      setPriceData(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching price data:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // initial fetch
    const interval = setInterval(fetchData, 10000); // refresh every 10 sec
    return () => clearInterval(interval);
  }, []);

  // Stats
  const highestPrice = priceData.length > 0
    ? Math.max(...priceData.map(d => d.price))
    : 0;
  const lowestPrice = priceData.length > 0
    ? Math.min(...priceData.map(d => d.price))
    : 0;
  const averagePrice = priceData.length > 0
    ? (priceData.reduce((sum, d) => sum + d.price, 0) / priceData.length).toFixed(2)
    : 0;

  return (
    <div>
      <Header />
      <div className="price-analytics-container">
        <h1 className="title">Solara Token Analytics</h1>

        {loading ? (
          <p style={{ color: "#fff" }}>Loading data...</p>
        ) : (
          <>
            <div className="analytics-stats">
              <p>📈 Highest Price: <strong>{highestPrice} INR</strong></p>
              <p>📉 Lowest Price: <strong>{lowestPrice} INR</strong></p>
              <p>📊 Average Price: <strong>{averagePrice} INR</strong></p>
            </div>

            <div className="chart-wrapper">
              {/* Line Chart */}
              <div className="chart-container">
                <h2>Price Trend</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={priceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={['auto', 'auto']} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="#6A1B9A"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Bar Chart */}
              <div className="chart-container">
                <h2>Trading Volume</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={priceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="volume" fill="#6A1B9A" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PriceAnalytics;
