import { useNavigate } from "react-router-dom";
import "../App.css";

function About() {
  const navigate = useNavigate();

  return (
    <div className="page-dark">
      {/* --- PREMIUM NAVBAR --- */}
      <div className="navbar">
        <div
          className="logo"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          ⚡ ARYAVARTA <span>EV</span>
        </div>

        <div className="nav-links">
          <button className="nav-btn" onClick={() => navigate("/")}>
            Home
          </button>
          <button className="nav-btn active-nav" onClick={() => navigate("/about")}>
            About
          </button>
          <button className="nav-btn" onClick={() => navigate("/contact")}>
            Contact Us
          </button>
        </div>
      </div>

      <div className="info-page">
        <div className="info-card">
          
          <p className="info-tag">ABOUT ARYAVARTA EV</p>
          <h1 style={{ fontSize: "2.8rem", marginBottom: "15px", color: "#fff" }}>
            Driving India's <span style={{ color: "#00bcd4" }}>EV</span> Future
          </h1>
          <p className="info-text" style={{ fontSize: "16px", lineHeight: "1.7", color: "#cbd5e1" }}>
            Aryavarta EV Connect is a comprehensive EV charging discovery and management platform 
            that helps electric vehicle owners locate charging stations, check real-time availability, 
            plan routes, and enjoy a seamless charging experience across India.
          </p>

          <div className="info-grid" style={{ marginBottom: "50px" }}>
            <div className="info-box" style={{ borderColor: "rgba(0, 188, 212, 0.3)" }}>
              <h3 style={{ color: "#00bcd4", display: "flex", alignItems: "center", gap: "8px" }}>
                🎯 Our Mission
              </h3>
              <p>To make EV charging accessible, reliable, and convenient for every electric vehicle owner in India.</p>
            </div>
            
            <div className="info-box" style={{ borderColor: "rgba(0, 188, 212, 0.3)" }}>
              <h3 style={{ color: "#00bcd4", display: "flex", alignItems: "center", gap: "8px" }}>
                👁️ Our Vision
              </h3>
              <p>To build a connected EV ecosystem that accelerates sustainable transportation nationwide.</p>
            </div>
          </div>

          <h2 style={{ textAlign: "center", margin: "40px 0 20px 0", letterSpacing: "1px", color: "#fff" }}>
            WHY CHOOSE ARYAVARTA EV?
          </h2>
          
          <div className="info-grid">
            <div className="info-box">
              <h3 style={{ color: "#00bcd4" }}>📍 Smart Station Discovery</h3>
              <p>Locate nearby EV charging stations with advanced city-wise search and filtering.</p>
            </div>

            <div className="info-box">
              <h3 style={{ color: "#00bcd4" }}>🕒 Real-Time Availability</h3>
              <p>Check charger status and available time slots before planning your visit.</p>
            </div>

            <div className="info-box">
              <h3 style={{ color: "#00bcd4" }}>🚀 Navigation Integration</h3>
              <p>Get instant directions to your selected charging station through map services.</p>
            </div>

            <div className="info-box">
              <h3 style={{ color: "#00bcd4" }}>📱 Seamless User Experience</h3>
              <p>A clean, responsive, and intuitive platform designed for effortless EV charging management.</p>
            </div>
          </div>

          <h2 style={{ textAlign: "center", margin: "60px 0 20px 0", color: "#fff" }}>OUR IMPACT</h2>
          <div className="info-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px" }}>
            <div className="info-box" style={{ textAlign: "center", background: "linear-gradient(145deg, #111a2e, #0b1320)" }}>
              <h1 style={{ color: "#00bcd4", margin: "0 0 5px 0", fontSize: "2rem" }}>10,000+</h1>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: "bold" }}>Charging Stations</p>
              <span style={{ fontSize: "11px", color: "#708090" }}>Across India</span>
            </div>
            <div className="info-box" style={{ textAlign: "center", background: "linear-gradient(145deg, #111a2e, #0b1320)" }}>
              <h1 style={{ color: "#00bcd4", margin: "0 0 5px 0", fontSize: "2rem" }}>100+</h1>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: "bold" }}>Cities Covered</p>
              <span style={{ fontSize: "11px", color: "#708090" }}>And Expanding</span>
            </div>
            <div className="info-box" style={{ textAlign: "center", background: "linear-gradient(145deg, #111a2e, #0b1320)" }}>
              <h1 style={{ color: "#00bcd4", margin: "0 0 5px 0", fontSize: "2rem" }}>24/7</h1>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: "bold" }}>Platform Availability</p>
              <span style={{ fontSize: "11px", color: "#708090" }}>Always Accessible</span>
            </div>
            <div className="info-box" style={{ textAlign: "center", background: "linear-gradient(145deg, #111a2e, #0b1320)" }}>
              <h1 style={{ color: "#00bcd4", margin: "0 0 5px 0", fontSize: "2rem" }}>Growing</h1>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: "bold" }}>EV Community</p>
              <span style={{ fontSize: "11px", color: "#708090" }}>And Counting</span>
            </div>
          </div>

          <div className="about-highlight" style={{ marginTop: "50px" }}>
            <h2 style={{ marginBottom: "25px", borderBottom: "1px dashed rgba(255,255,255,0.1)", paddingBottom: "10px" }}>
              Our Core Values
            </h2>
            <ul style={{ listStyleType: "none", padding: 0 }}>
              <li style={{ marginBottom: "15px", fontSize: "15px" }}>
                <b style={{ color: "#ff5722" }}>💡 Innovation:</b> Building smart solutions for the future of mobility.
              </li>
              <li style={{ marginBottom: "15px", fontSize: "15px" }}>
                <b style={{ color: "#4caf50" }}>🌱 Sustainability:</b> Supporting India's transition to clean transportation.
              </li>
              <li style={{ marginBottom: "15px", fontSize: "15px" }}>
                <b style={{ color: "#2196f3" }}>🤝 Reliability:</b> Providing accurate and dependable charging information.
              </li>
              <li style={{ marginBottom: "15px", fontSize: "15px" }}>
                <b style={{ color: "#e91e63" }}>🚀 User-Centric Design:</b> Delivering simple and intuitive user experiences.
              </li>
            </ul>
          </div>

          <div style={{ textAlign: "center", marginTop: "40px", color: "#708090", fontSize: "14px", fontStyle: "italic" }}>
            ⚡ Together, let's build a stronger and greener India with <span style={{ color: "#00bcd4", fontWeight: "bold" }}>Aryavarta EV</span>.
          </div>

        </div>
      </div>
    </div>
  );
}

export default About;