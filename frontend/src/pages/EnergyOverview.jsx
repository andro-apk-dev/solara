// EnergyOverview.jsx
import React, { useState, useEffect } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell, Legend } from 'recharts';
import "./EnergyOverview.css";
import Header from "../components/Header";
import { getEnergyData } from "../utils/energyData"; // Virtual data generator
import { saveAs } from "file-saver";

const COLORS = ["#ff9800", "#00bcd4", "#4caf50"]; // Solar, Wind, Hydro

const EnergyOverview = () => {
    const [energyData, setEnergyData] = useState([]);
    const [sourceData, setSourceData] = useState([]);
    const [view, setView] = useState("daily");

    useEffect(() => {
        const interval = setInterval(() => {
            const data = getEnergyData();
            setEnergyData(prev => {
                const updated = [...prev, data];
                return updated.slice(-10); // Keep last 10 points
            });

            // Breakdown into energy sources
            setSourceData([
                { name: "Solar", value: data.production * 0.5 },
                { name: "Wind", value: data.production * 0.3 },
                { name: "Hydro", value: data.production * 0.2 },
            ]);
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const totalProd = energyData.reduce((sum, d) => sum + parseFloat(d.production), 0);
    const totalCons = energyData.reduce((sum, d) => sum + parseFloat(d.consumption), 0);
    const efficiency = totalProd ? ((totalCons / totalProd) * 100).toFixed(0) : 0;

    const exportCSV = () => {
        const csv = [
            ["Timestamp", "Production", "Consumption"].join(","),
            ...energyData.map(d => [d.timestamp, d.production, d.consumption].join(","))
        ].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        saveAs(blob, "energy_data.csv");
    };

    return (
        <div>
            <Header />
            <div className="energy-overview-container">
                <h1>Energy Overview</h1>

                {/* View Switcher */}
                <div className="view-buttons">
                    <button onClick={() => setView("daily")}>Daily</button>
                    <button onClick={() => setView("weekly")}>Weekly</button>
                    <button onClick={() => setView("monthly")}>Monthly</button>
                </div>

                {/* Cards */}
                <div className="view-buttons">
                    <div className="card">
                        <h2>Total Produced</h2>
                        <p className="card-value">{totalProd.toFixed(0)} units</p>
                    </div>
                    <div className="card">
                        <h2>Total Consumed</h2>
                        <p className="card-value">{totalCons.toFixed(0)} units</p>
                    </div>
                    <div className="card">
                        <h2>Efficiency</h2>
                        <p className="card-value">{efficiency}%</p>
                    </div>
                    <div className="card">
                        <h2>Comparison</h2>
                        <p className="card-value">+12% vs last period</p>
                    </div>
                </div>

                {/* Line Chart */}
                <div className="chart-grid">
                <div className="chart-container">
                    <h2>Production vs Consumption ({view})</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={energyData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="timestamp" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="production" stroke="#00c853" strokeWidth={2} />
                            <Line type="monotone" dataKey="consumption" stroke="#ff0000" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie Chart */}
                <div className="chart-container">
                    <h2>Energy Source Breakdown</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={sourceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                {sourceData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                </div>
                {/* Export Button */}
                <div style={{ marginTop: "20px" }}>
                    <button onClick={exportCSV}>Export Data (CSV)</button>
                </div>
            </div>
        </div>
    );
};

export default EnergyOverview;
