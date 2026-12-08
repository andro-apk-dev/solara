import React, { useEffect, useState } from "react";
import "./About.css";
import { collection, getDocs, query } from "firebase/firestore";
import { dbase } from "../firebaseConfig"; // your Firestore config
import Header from "../components/Header";

const About = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const q = query(collection(dbase, "aboutPage"));
        const querySnapshot = await getDocs(q);

        // Assuming you only have one document in 'aboutPage' collection
        const dataArray = [];
        querySnapshot.forEach((doc) => {
          dataArray.push(doc.data());
        });

        if (dataArray.length > 0) {
          setAboutData(dataArray[0]); // Use the first document
        } else {
          console.warn("No documents found in 'aboutPage'");
        }

      } catch (error) {
        console.error("Error fetching Firestore data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  if (loading) {
    return <div className="about-container">Loading...</div>;
  }

  if (!aboutData) {
    return <div className="about-container">Failed to load About page data.</div>;
  }

  return (
    <div>
      <Header/>
      
    <div className="about-container">
      <div className="about-content">
        <div className="left-column">
          <div className="logo">{aboutData.logo}</div>
            <div className="slogan">{aboutData.slogan}</div>
        </div>
      <div className="about-right">
          <h2 className="set-h2">{aboutData.title}</h2>
          <p className="set-para">{aboutData.subtitle}</p>
          <section className="section">
            <h2>{aboutData.visionTitle}</h2>
            <p>{aboutData.visionText}</p>
          </section>
          <section className="section">
            <h2>{aboutData.howItWorksTitle}</h2>
            <ul>
              {Object.values(aboutData.howItWorksList||{}).map((item, index) => (
                <li key={index}><strong>{item.bold}</strong> – {item.text}</li>
              ))}
            </ul>
          </section>

          <section className="section">
            <h2>{aboutData.whySolaraTitle}</h2>
            <ul>
              {Object.values(aboutData.whySolaraList||{}).map((item, index) => (
                <li key={index}><strong>{item.bold}</strong> – {item.text}</li>
              ))}
            </ul>
          </section>

          <footer className="footer">
            <p>{aboutData.footer}</p>
          </footer>
        </div>
        </div>
    </div>
    </div>
  );
};

export default About;
