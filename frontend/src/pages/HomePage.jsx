import React from "react";
import "../index.css";

function Homepage() {
  // Generate 50 floating particles
  const particles = Array.from({ length: 50 }).map((_, i) => {
    const size = Math.random() * 4 + 2; // 2px - 6px
    const style = {
      top: Math.random() * window.innerHeight,
      left: Math.random() * window.innerWidth,
      width: `${size}px`,
      height: `${size}px`,
      animationDuration: `${3 + Math.random() * 5}s`,
    };
    return <div key={i} className="particle" style={style}></div>;
  });

  return (
    <div className="homepage-container">
      {/* Floating particles */}
      {particles}

      {/* Energy scene */}
      <div className="energy-scene">
        <div className="globe">
          <div className="globe-inner"></div>
        </div>

        <div className="source solar">☀️</div>
        <div className="source wind">💨</div>
        <div className="source hydro">💧</div>

        <svg className="energy-line">
          <line x1="120" y1="480" x2="410" y2="260" className="line solar-line" />
          <line x1="680" y1="480" x2="410" y2="260" className="line wind-line" />
          <line x1="380" y1="560" x2="410" y2="260" className="line hydro-line" />
        </svg>
      </div>

      {/* Homepage text */}
      <div className="homepage-content">
        <h1>Welcome to Solar Energy World</h1>
        <p>Explore clean energy around the globe!</p>
      </div>
    </div>
  );
}

export default Homepage;
