import React, { useState } from "react";
import './Features.css';
const features=[
    {
        title: "Decentralized",
        description: "Peer-to-peer energy trading without intermediaries.",
        details: [
        "Blockchain ensures fair and transparent transactions.",
        "Reduces dependency on centralized power grids.",
        "Empowers consumers to buy and sell energy freely.",
        ],
        icon: "⚡",
    },{
        title: "Transparency",
        description: "Every transaction is recorded on the blockchain.",
        details: [
          "Users can verify energy sources in real-time.",
          "Prevents fraud and ensures fair pricing.",
          "Smart contracts automate secure transactions.",
        ],
        icon: "🔍",
    },{
        title: "Innovation",
        description: "AI-driven analytics optimize energy distribution.",
        details: [
        "Machine learning predicts energy demands.",
        "Grid optimization reduces energy waste.",
        "Integration with IoT devices for efficiency.",
        ],
        icon: "🚀",
    },
];
const Features=()=>{
    const [expanded,setExpanded]=useState(null);
    const toggleExpand=(index)=>{
        setExpanded(expanded===index?null:index);
    };  
    return (
        <section className="features-section">
            {features.map((feature,index)=>(
                <div className="feature-box" key={index}>
                <h2 className="" onClick={()=>toggleExpand(index)}>
                    {feature.icon}{feature.title}
                </h2>
                <p>{feature.description}</p>
                {expanded===index &&(
                    <ul className="feature-details">
                        {feature.details.map((deatil,i)=>(
                            <li key={i}>{deatil}</li>
                        ))}
                    </ul>
                )}
                <button onClick={()=>toggleExpand(index)}>
                    {expanded===index?"Show Less":"Learn More"}
                </button>
                </div>
            ))}
        </section>
    );
};
export default Features;