import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "./config";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    phoneNumber: "",
    carModel: "",
    vehicleRegistrationNumber: "",
    preferredChargerType: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    try {
      setIsLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/users/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const contentType = response.headers.get("content-type");
      const data =
        contentType && contentType.includes("application/json")
          ? await response.json()
          : await response.text();

      if (response.ok) {
        setMessage("Signup successful");
        setMessageType("success");

        setTimeout(() => {
          navigate("/login");
        }, 900);
      } else {
        setMessage(
          typeof data === "string" ? data : data?.message || "Signup failed"
        );
        setMessageType("error");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setMessage("Server error");
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-dark-page">
      <div className="form-card">
        <h1>Aryavarta EV Connect</h1>
        <p>Create your EV charging account</p>
        <h2>Sign Up</h2>

        {message && (
          <div className={`form-message ${messageType}`}>{message}</div>
        )}

        <form onSubmit={handleSignup}>
          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter full name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <label>Username</label>
          <input
            type="text"
            name="username"
            placeholder="Enter username"
            value={formData.username}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            placeholder="Enter phone number"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
          />

          <label>Car Model</label>
          <input
            type="text"
            name="carModel"
            placeholder="Enter car model"
            value={formData.carModel}
            onChange={handleChange}
          />

          <label>Vehicle Registration Number</label>
          <input
            type="text"
            name="vehicleRegistrationNumber"
            placeholder="Enter vehicle registration number"
            value={formData.vehicleRegistrationNumber}
            onChange={handleChange}
          />

          <label>Preferred Charger Type</label>
          <select
            name="preferredChargerType"
            value={formData.preferredChargerType}
            onChange={handleChange}
          >
            <option value="">Select charger type</option>
            <option value="AC Fast Charger">AC Fast Charger</option>
            <option value="DC Fast Charger">DC Fast Charger</option>
            <option value="CCS Charger">CCS Charger</option>
            <option value="Type 2 Charger">Type 2 Charger</option>
          </select>

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>

        <div className="auth-footer-links">
          <p>
            Already have an account?{" "}
            <Link to="/login" className="highlight-link">
              Login
            </Link>
          </p>

          <Link to="/" className="back-home-link">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;