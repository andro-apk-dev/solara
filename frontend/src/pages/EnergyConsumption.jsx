import React, { useEffect, useState } from "react";
import './EnergyConsumption.css';
import Header from '../components/Header.jsx';
import { CartesianGrid, Line, LineChart, Pie, Cell, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

const EnergyConsumption = () => {
  const [energyData, setEnergyData] = useState([]);
  const [energySource, setEnergySource] = useState([]);

  // Fetch from backend
  const fetchEnergyData = async () => {
    try {
      const res = await fetch("http://localhost:5001/energyconsumption");
      const data = await res.json();
      setEnergyData(data.energyData);
      setEnergySource(data.energySource);
    } catch (error) {
      console.error("Error fetching energy data:", error);
    }
  };

  useEffect(() => {
    fetchEnergyData();
    const interval = setInterval(fetchEnergyData, 10000); // refresh every 10 sec
    return () => clearInterval(interval);
  }, []);

  const COLOR = ["#FFBB28", "#0088FE", "#00C49F", "#FF8042"];

  return (
    <div>
      <Header />
      <div className="energy-consumption-container">
        <div className="title">Energy Consumption Analytics</div>

        {/* Line Chart */}
        <div className="chart-wrapper">
        <div className="chart-container">
          <h2>Energy Usage (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={energyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[100, 250]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="usage"
                stroke="#FFBB28"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="chart-container">
          <h2>Energy Source Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={energySource}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884D8"
                dataKey="value"
                label
              >
                {energySource.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLOR[index % COLOR.length]} />
                ))}
              </Pie>
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>
    </div>
  );
};

export default EnergyConsumption;
