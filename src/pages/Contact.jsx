import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Contact() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    query: "",
  });

  const [showPopup, setShowPopup] = useState(false);

  // ⚡ USER-DRIVEN UPGRADE: Auto-fill form if user is already logged in
  useEffect(() => {
    try {
      const loggedInUser = JSON.parse(localStorage.getItem("user")) || 
                           JSON.parse(localStorage.getItem("currentUser")) || 
                           JSON.parse(localStorage.getItem("profile")) || {};
      
      if (loggedInUser.fullName || loggedInUser.name || loggedInUser.email) {
        setFormData(prev => ({
          ...prev,
          name: loggedInUser.fullName || loggedInUser.name || prev.name,
          email: loggedInUser.email || prev.email,
        }));
      }
    } catch (error) {
    }
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setShowPopup(true);

    setFormData(prev => ({
      ...prev,
      query: "",
    }));

    setTimeout(() => {
      setShowPopup(false);
    }, 3500);
  };

  return (
    <div className="page-dark">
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
          <button className="nav-btn" onClick={() => navigate("/about")}>
            About
          </button>
          <button className="nav-btn active-nav" onClick={() => navigate("/contact")}>
            Contact Us
          </button>
        </div>
      </div>

      <div className="contact-page">
        <div className="contact-card">
          <p className="info-tag">CONTACT SUPPORT</p>
          <h1>Tell Us Your Query</h1>
          <p className="info-text">
            Share your doubt, inconvenience, or query with us. You can write a
            short or long message.
          </p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label>Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Doubt / Query</label>
            <textarea
              name="query"
              placeholder="Write your doubt or query here..."
              value={formData.query}
              onChange={handleChange}
              rows="8"
              required
            />

            <button type="submit" className="contact-submit-btn">
              Send Query
            </button>
          </form>
        </div>
      </div>

      {showPopup && (
        <div className="custom-popup">
          Hello, sorry for the inconvenience. We will reach out to you soon.
        </div>
      )}
    </div>
  );
}

export default Contact;