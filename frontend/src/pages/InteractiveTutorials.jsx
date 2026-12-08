import React, { useState, useEffect } from "react";
import "./InteractiveTutorials.css";
import Header from "../components/Header";
import { dbase } from "../firebaseConfig"; // 🔥 import Firestore config
import { collection, getDocs, query, orderBy } from "firebase/firestore";

const InteractiveTutorials = () => {
  const [tutorialsSteps, setTutorialsSteps] = useState([]);
  const [selectedStep, setSelectedStep] = useState(null);

  // 🔥 Fetch from Firestore
  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        const q = query(collection(dbase, "tutorials"), orderBy("order", "asc"));
        const querySnapshot = await getDocs(q);
        const steps = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTutorialsSteps(steps);
        if (steps.length > 0) setSelectedStep(steps[0]); // default first step
      } catch (error) {
        console.error("Error fetching tutorials:", error);
      }
    };
    fetchTutorials();
  }, []);

  return (
    <div>
      <Header />
      <div className="interactive-tutorials-container">
        {/* Left section - step navigation */}
        <div className="tutorials-sidebar">
          <h2>Steps</h2>
          <ul>
            {tutorialsSteps.map((step, index) => (
              <li
                key={step.id}
                className={selectedStep?.id === step.id ? "active-step" : ""}
                onClick={() => setSelectedStep(step)}
              >
                <h3>{step.title}</h3>
                <p>{step.subtitle}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Right section - details */}
        <div className="tutorials-content">
          {selectedStep ? (
            <>
              <h1>{selectedStep.title}</h1>
              <p>{selectedStep.content}</p>
            </>
          ) : (
            <p>Loading tutorials...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveTutorials;
