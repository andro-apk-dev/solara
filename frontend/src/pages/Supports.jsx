import React, { useState } from "react";
import './Support.css';
import Header from "../components/Header";
const faqData=[
    { question: "How do I buy tokens?", answer: "You can buy tokens from the marketplace using your crypto wallet." },
    { question: "What is Solara?", answer: "Solara is a decentralized energy marketplace powered by blockchain and AI." },
    { question: "How do I contact support?", answer: "You can reach us via email at support@solara.com or use the form below." }
];
const SupportPage=()=>{
    const[activeIndex,setActiveIndex]=useState(null);
    const toggleFAQ=(index)=>{
        setActiveIndex(activeIndex===index?null:index);
    }
    return(
        <div>
            <Header/>
            <div className="support-container">
                <h2 className="support-header">Support & Help Center</h2>
                
            </div>
        </div>
    );
};
export default SupportPage;