import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { API_BASE_URL } from "../config";

function ProfilePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    phoneNumber: "",
    carModel: "",
    vehicleRegistrationNumber: "",
    preferredChargerType: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("loggedInUser") || localStorage.getItem("user") || localStorage.getItem("currentUser");
    const loggedInUser = rawUser ? JSON.parse(rawUser) : null;

    if (!loggedInUser || (!loggedInUser.id && !loggedInUser.userId)) {
      navigate("/login");
      return;
    }

    setFormData({
      fullName: loggedInUser.fullName || "",
      username: loggedInUser.username || "",
      email: loggedInUser.email || "",
      phoneNumber: loggedInUser.phoneNumber || "",
      carModel: loggedInUser.carModel || loggedInUser.vehicleModel || "",
      vehicleRegistrationNumber: loggedInUser.vehicleRegistrationNumber || loggedInUser.vehicleNumber || "",
      preferredChargerType: loggedInUser.preferredChargerType || "",
    });
  }, [navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    const rawUser = localStorage.getItem("loggedInUser") || localStorage.getItem("user");
    const loggedInUser = rawUser ? JSON.parse(rawUser) : null;

    if (!loggedInUser || (!loggedInUser.id && !loggedInUser.userId)) {
      setMessage("Please login first.");
      setMessageType("error");
      navigate("/login");
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.carModel.trim() ||
      !formData.vehicleRegistrationNumber.trim() ||
      !formData.preferredChargerType.trim()
    ) {
      setMessage("Please fill all required fields.");
      setMessageType("error");
      return;
    }

    try {
      setIsSaving(true);
      const activeId = loggedInUser.id || loggedInUser.userId;

      const response = await fetch(
        `${API_BASE_URL}/api/users/${activeId}/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName,
            username: formData.username,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            carModel: formData.carModel,
            vehicleRegistrationNumber: formData.vehicleRegistrationNumber,
            preferredChargerType: formData.preferredChargerType,
          }),
        }
      );

      const contentType = response.headers.get("content-type");
      const data =
        contentType && contentType.includes("application/json")
          ? await response.json()
          : await response.text();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Profile update failed"
        );
      }

      localStorage.setItem("loggedInUser", JSON.stringify(data));
      localStorage.setItem("user", JSON.stringify(data));

      setMessage("Profile saved successfully.");
      setMessageType("success");

      setTimeout(() => {
        navigate("/dashboard"); 
      }, 800);
    } catch (error) {
      console.error("Profile update error:", error);
      setMessage(error.message || "Server error");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <h1 style={{ margin: 0 }}>Update Profile</h1>
          <button 
            type="button" 
            onClick={() => navigate(-1)} 
            style={{ background: "none", border: "none", color: "#00d2ff", cursor: "pointer", fontWeight: "bold", fontSize: "16px" }}
          >
            ← Back
          </button>
        </div>
        <p>Please complete your profile details.</p>

        {message && (
          <div className={`form-message ${messageType}`}>{message}</div>
        )}

        <form onSubmit={handleSubmit} className="profile-grid">
          <div className="profile-field full">
            <label>Full Name (as per Aadhar Card) *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter full name"
            />
          </div>

          <div className="profile-field">
            <label>Username *</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
            />
          </div>

          <div className="profile-field">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
            />
          </div>

          <div className="profile-field">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Enter phone number"
            />
          </div>

          <div className="profile-field">
            <label>Car Model *</label>
            <input
              type="text"
              name="carModel"
              value={formData.carModel}
              onChange={handleChange}
              placeholder="Enter your car model"
            />
          </div>

          <div className="profile-field">
            <label>Vehicle Registration Number *</label>
            <input
              type="text"
              name="vehicleRegistrationNumber"
              value={formData.vehicleRegistrationNumber}
              onChange={handleChange}
              placeholder="Enter registration number (e.g. MH12AB4587)"
            />
          </div>

          <div className="profile-field full">
            <label>Preferred Charger Type *</label>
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
          </div>

          <div className="profile-field full">
            <button
              type="submit"
              className="profile-save-btn"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;