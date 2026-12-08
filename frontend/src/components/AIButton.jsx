
import React, { useState } from "react";
import "./AIButton.css";
import aiimage from "../images/icons8-ai-48.png";

const AIButton = () => {
  const [imagePreview, setImagePreview] = useState(null);
  const [explanation, setExplanation] = useState("");
  const [ailoading, setAILoading] = useState(true);
  const [snipping, setSnipping] = useState(false);

  // Typewriter effect function
  const typeWriter = (text) => {
    setExplanation("");
    let i = 0;
    const interval = setInterval(() => {
      setExplanation((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
      }
    }, 40); 
  };

  // Trigger Python system snip
  const getSystemSnip = async () => {
    try {
      setSnipping(true);
      const res = await fetch("http://localhost:5000/snip");
      const data = await res.json();
      setSnipping(false);

      if (data.image) {
        const base64Image = `data:image/png;base64,${data.image}`;
        setImagePreview(base64Image);
        setAILoading(true);
        setExplanation("");

        // Send image to AI backend
        const aiRes = await fetch("http://localhost:5000/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image }),
        });
        const result = await aiRes.json();
        setAILoading(false);

        const text = result.explanation || "AI could not analyze this image.";
        typeWriter(text); // use typewriter instead of setExplanation
      } else {
        setExplanation("No image captured.");
        setAILoading(false);
      }
    } catch (err) {
      console.error(err);
      setExplanation("Error fetching snip from Python.");
      setAILoading(false);
      setSnipping(false);
    }
  };

  return (
    <>
      {/* Floating AI button */}
      <button
        className="ai-floating-btn"
        onClick={getSystemSnip}
        title="Click to start system snip"
      >
        <img className="ai-image" src={aiimage} alt="AI" />
      </button>

      {/* Preview + AI explanation */}
      {imagePreview && (
        <div className="ai-preview-box">
          <div
            className="ai-button-preview-close"
            onClick={() => {
              setImagePreview(null);
              setExplanation("");
              setAILoading(true);
            }}
          >
            ✖
          </div>
          <img
            src={imagePreview}
            alt="Snip Preview"
            className="ai-preview-img"
          />
          {ailoading ? (
            <p>Loading...</p>
          ) : (
            <p className="ai-preview-text">{explanation}</p>
          )}
        </div>
      )}
    </>
  );
};

export default AIButton;
