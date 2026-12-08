import React, { useEffect, useState } from "react";
import './Team.css';
import Header from "../components/Header";
import { collection, getDocs } from "firebase/firestore";
import { dbase } from "../firebaseConfig"; // adjust path as needed

import defalutImage from "../logo.svg";
const TeamPage = () => {
  const [teamsData, setTeamsData] = useState([]);

  useEffect(() => {
    const fetchTeamData = async () => {
      try {
        const querySnapshot = await getDocs(collection(dbase, "teamMembers")); // adjust "teamMembers" as your collection name
        const teamList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTeamsData(teamList);
      } catch (error) {
        console.error("Error fetching team data:", error);
      }
    };

    return ()=>fetchTeamData();
  }, []);

  return (
    <div>
      <Header />
      <div className="team-container">
        {teamsData.map((team, index) => (
          <div className="team-card" key={team.id || index}>
            <img src={team.image ? team.image:defalutImage} alt={team.name} />
            <h2 className="team-name">{team.name}</h2>
            <p className="team-role">{team.role}</p>
            <p className="team-bio">{team.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeamPage;
