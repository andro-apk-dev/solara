import React, { useState, useEffect } from "react";
import { collection, getDocs, query,orderBy, onSnapshot } from "firebase/firestore";
import { dbase } from "../firebaseConfig"; // adjust path if needed
import './QuickStartGuide.css';
import Header from "../components/Header";

const QuickStartGuide = () => {
  const [sections, setSections] = useState([]);
  const [openSection, setOpenSection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
   const q = query(collection(dbase, "quickstart_guide"), orderBy("rank"));
    const fetchsection =onSnapshot(q,(snapshot) => {
      
         //const snapshot=await getDocs(q);
         const data = snapshot.docs.map((doc) => doc.data());
        setSections(data);
        setLoading(false);
      },(error)=>{
        console.error("Error fetching quick start guide:", error);
    });

    return ()=> fetchsection();
  }, []);

  const toggleSection = (index) => {
    setOpenSection(openSection === index ? null : index);
  };

  return (
    <div>
      <Header />
      <div className="quickstart-container">
        <h1 className="guide-title gradient-glow">Solara Quick Start Guide 🚀</h1>
        <p className="guide-subtitle">Get up and running in 5 minutes ⏱️</p>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="section-container">
            {sections.map((section, index) => (
              <div key={index} className={`guide-section ${openSection === index ? 'open' : ''}`}>
                <div
                  className="section-header"
                  onClick={() => toggleSection(index)}
                  tabIndex={0}
                  role="button"
                  aria-expanded={openSection === index}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && toggleSection(index)}
                >
                  <h2>{section.title}</h2>
                  <span className="toggle-icon">{openSection === index ? '−' : '+'}</span>
                </div>

                {openSection === index && (
                  <div className="section-content">
                    <p>{section.content}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="pro-tip">
          <strong>💡 Pro Tip:</strong> Check our full documentation for advanced tools and integrations.
        </div>
      </div>
    </div>
  );
};

export default QuickStartGuide;
