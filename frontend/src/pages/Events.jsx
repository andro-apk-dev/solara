import React, { useEffect, useState } from "react";
import './Events.css';
import Header from "../components/Header";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { dbase } from "../firebaseConfig"; // Make sure your Firestore instance is exported as dbase

const EventsPage = () => {
  const [eventsData, setEventsData] = useState([]);

  useEffect(() => {
    const q = query(collection(dbase, "events"), orderBy("date")); // sort by date field (timestamp or string)

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEventsData(events);
    });
    return () => unsubscribe(); // Cleanup on component unmount
  }, []);

  return (
    <div>
      <Header />
      <div className="events-container">
      <div className="events-box">
        {eventsData.map((evnt, index) => (
          <div className="event-card" key={index}>
            <img src={evnt.imageUrl} alt={evnt.title} />
            <h2 className="event-title">{evnt.title}</h2>
            <p className="event-date">{evnt.date.toDate().toDateString()}</p>
            <p className="event-venue"><strong>Venue:</strong> {evnt.venue}</p>
            <p className="event-description">{evnt.description}</p>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
};

export default EventsPage;
