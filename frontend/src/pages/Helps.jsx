import React, { useEffect, useState } from "react";
import "./Helps.css";
import Header from "../components/Header";
import { dbase } from "../firebaseConfig"; // Make sure you have initialized Firebase
import { collection, getDocs, query, where } from "firebase/firestore";

const HelpPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [guides, setGuides] = useState([]);
  const [helpTopics, setHelpTopics] = useState([]);
  const [activeFAQ, setActiveFAQ] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const faqSnapshot = await getDocs(query(collection(dbase, "faqs"), where("popular", "==", true)));
        const guideSnapshot = await getDocs(collection(dbase, "guides"));
        const topicSnapshot = await getDocs(collection(dbase, "help_topics"));

        setFaqs(faqSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setGuides(guideSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setHelpTopics(topicSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Error fetching help data:", err);
      }
    };

    fetchData();
  }, []);

  const toggleFAQ = (index) => {
    setActiveFAQ(activeFAQ === index ? null : index);
  };

  return (
    <div>
      <Header />
      <div className="help-container">
        <div className="help-box">
        <h2>Help & Support</h2>

        {/* 🔹 Quick Help Topics */}
        <div className="help-topics">
          <h3>Quick Help Topics</h3>
          {helpTopics.map((topic, index) => (
            <div key={index} className="topic-item">
              <h4>{topic.title}</h4>
              <ul>
                {topic.steps?.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 🔹 Top FAQs */}
        <div className="faq-section">
          <h3>Top FAQs</h3>
          {faqs.map((item, index) => (
            <div key={index} className="faq-item" onClick={() => toggleFAQ(index)}>
              <h4>{item.question}</h4>
              {activeFAQ === index && <p>{item.answer}</p>}
            </div>
          ))}
        </div>

        {/* 🔹 Guides */}
        <div className="guides-sections">
          <h3>User Guides</h3>
          {guides.map((guide, index) => (
            <div key={index} className="guide-item">
              <h4>{guide.title}</h4>
              <p>{guide.description}</p>
              {guide.url && (
                <a href={guide.url} target="_blank" rel="noopener noreferrer">
                  Read more →
                </a>
              )}
            </div>
          ))}
        </div>

        {/* 🔹 Contact Summary */}
        <div className="contact-section">
          <h3>Still Need Help?</h3>
          <p>If you're still stuck, our support team is here for you.</p>
          <p>Email: <a href="mailto:support@solara.com">support@solara.com</a></p>
        </div>
      </div>
      </div>
    </div>
  );
};

export default HelpPage;
