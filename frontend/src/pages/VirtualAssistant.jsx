import react, { useState } from "react";
import "./VirtualAssistant.css";
import Header from "../components/Header";
import avatar from "../images/AI.webp"
const VirtualAssistant=()=>{
    const[chat,setChat]=useState([]);
    const[message,setMessage]=useState("");

    const handleMessage=()=>{
        if(message.trim==="")return;

        const userMessage={sender:"user",text:message};
        const aiResponse={sender:"ai",text:getAIResponse(message)};

        setChat([...chat,userMessage,aiResponse]);
        setMessage("");
    };
    const getAIResponse=(input)=>{
        const responses={
            "what is solara?": "Solara is a decentralized renewable energy marketplace powered by blockchain and AI.",
            "how does the token work?": "Solara tokens represent energy credits, allowing users to buy, sell, or trade energy efficiently.",
            "who created you?": "I am an AI designed to assist users within the Solara Virtual Hub.",
        };
        return responses[input.toLowerCase()]||"I'm still learning! Ask me something else.";
    };

    return(
        <div>
            <Header/>
            <div className="virtual-Assistance-container">
                <h1 className="title">Solara Virtual Assistant</h1>
                {/*AI Avatar Section*/}
                <div className="ai-intro">
                    <img src={avatar} alt="AI Avatar" className="ai-avatar"/>
                    <p>Hello! I am the AI behind Solara, here to guide you through the decentralized energy marketplace.
                    Ask me anything about Solara!
                    </p>
                </div>
                {/*Chat section*/}
                <div className="chat-container">
                    <div className="chat-box">
                        {chat.map((msg,index)=>(
                            <div key={index} className={`chat-message ${msg.sender}`}>
                                <p>{msg.text}</p>
                            </div>
                        ))}
                    </div>
                    <div className="chat-input">
                        <input
                            type="text" placeholder="Ask the AI..."
                            value={message}
                            onChange={(e)=>setMessage(e.target.value)}
                            />
                            <button onClick={handleMessage}>Send</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default VirtualAssistant;