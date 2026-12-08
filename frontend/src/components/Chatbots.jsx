import React, { useState, useEffect } from 'react';
import './Chatbot.css';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [qaData, setQaData] = useState([]);
  const [initialQuestions, setInitialQuestions] = useState([]);

  const toggleChat = () => setIsOpen(!isOpen);

  // Load CSV Q&A from server
  useEffect(() => {
    fetch('http://localhost:5001/qa')
      .then(res => res.json())
      .then(data => {
        setQaData(data);
        const shuffled = data.sort(() => 0.5 - Math.random());
        setInitialQuestions(shuffled.slice(0, 10));
      });
  }, []);

  const handleSend = (userText) => {
    const text = userText || input;
    if (!text.trim()) return;

    setMessages(prev => [...prev, { from: 'user', text }]);
    setInput('');

    // Find answer
    const found = qaData.find(qa => qa.question.toLowerCase() === text.toLowerCase());

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          from: 'bot',
          text: found
            ? found.answer
            : `🤖 Sorry, I don't know the answer to "${text}". I'm learning!`
        }
      ]);
    }, 500);
  };

  const handleQuestionClick = (question) => {
    handleSend(question);
  };

  return (
    <>
      <div className="chatbot-fab" onClick={toggleChat}>💬</div>

      {isOpen && (
        <div className="chatbot-popup">
          <div className="chatbot-header">
            Solara Chatbot 🤖
            <span onClick={toggleChat} style={{ cursor: 'pointer' }}>✖</span>
          </div>

          <div className="chatbot-messages">
            {/* Default clickable questions */}
            {initialQuestions.map((qa, idx) => (
              <div
                key={idx}
                className="chat-msg bot clickable"
                onClick={() => handleQuestionClick(qa.question)}
              >
                {qa.question}
              </div>
            ))}

            {/* Chat messages */}
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-msg ${msg.from}`}>
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chatbot-input">
            <input
              type="text"
              value={input}
              placeholder="Ask something..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button onClick={() => handleSend()}>{">>"}</button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
