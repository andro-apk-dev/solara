import React, { useState, useEffect } from "react";
import './UpdatesPage.css';
import Header from "../components/Header";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { dbase } from "../firebaseConfig"; // adjust to your path

const UpdatesPage = () => {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const updatesRef = collection(dbase, "updates");
    const q = query(updatesRef, orderBy("date", "desc")); // order by latest

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const updatesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUpdates(updatesData);
    });

    return () => unsubscribe(); // cleanup
  }, []);

  const getTypeColor = (type) => {
    const colors = {
      feature: "#4CAF50",
      improvement: "#2196F3",
      bugfix: "#F44336",
      others:"#CCCCCC"
    };
    return colors[type] || "#4CAF50";
  };

  return (
    <div className="updates-page">
      <Header />
      <div className="updates-container">
        <h2>Latest Updates</h2>
        <div className="timeline-line"></div>

        {updates.map((update) => (
          <div key={update.id} className="updates-item">
            <div className="type-indicator" style={{ backgroundColor: getTypeColor(update.type) }}></div>
            <div className="update-content-wrapper">
              <p className="update-date">{new Date(update.date.seconds * 1000).toLocaleDateString()}</p>
              <h3 className="update-title">{update.title}</h3>
              <p className="update-content">{update.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpdatesPage;
