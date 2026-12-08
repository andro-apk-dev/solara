import React, { useEffect, useState } from "react";
import "./ProductionInsight.css";
import Header from "../components/Header";
import {
  LineChart,
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Line,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#FFBB2B", "#0088FE", "#00C49F"];

const ProductionInsight = () => {
  const [productionData, setProductionData] = useState([]);

  // Fetch from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:5001/production"); 
        const data = await res.json();

        // Keep only last 7 days
        const last7Days = data.slice(-7);

        setProductionData(last7Days);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  // For PieChart - take last day's data
  const latestDay =
    productionData.length > 0 ? productionData[productionData.length - 1] : null;

  const pieData = latestDay
    ? [
        { name: "Solar", value: latestDay.solar },
        { name: "Wind", value: latestDay.wind },
        { name: "Hydro", value: latestDay.hydro },
      ]
    : [];

  return (
    <div>
      <Header />
      <div className="production-insights-container">
        <h1 className="title">Production Insights</h1>

        {/* Line Chart */}
        <div className="chart-container">
          <h2>Energy Production Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={productionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="solar" stroke="#FFBB2B" strokeWidth={2} name="Solar" />
              <Line type="monotone" dataKey="wind" stroke="#0088FE" strokeWidth={2} name="Wind" />
              <Line type="monotone" dataKey="hydro" stroke="#00C49F" strokeWidth={2} name="Hydro" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart */}
        <div className="chart-container">
          <h2>Energy Production by Source</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={productionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="solar" fill="#FFBB2B" name="Solar" />
              <Bar dataKey="wind" fill="#0088FE" name="Wind" />
              <Bar dataKey="hydro" fill="#00C49F" name="Hydro" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="chart-container">
          <h2>Latest Day Production Split</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ProductionInsight;
