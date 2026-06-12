import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "./config";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!formData.username.trim() || !formData.password.trim()) {
      setMessage("Please enter username and password");
      setMessageType("error");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const contentType = response.headers.get("content-type");
      const data =
        contentType && contentType.includes("application/json")
          ? await response.json()
          : await response.text();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Invalid username or password"
        );
      }

      localStorage.removeItem("currentUser");
      localStorage.setItem("loggedInUser", JSON.stringify(data));
      localStorage.setItem("user", JSON.stringify(data));

      setMessage("Login successful");
      setMessageType("success");

      setTimeout(() => {
        navigate("/home");
      }, 800);
    } catch (error) {
      console.error("Login error:", error);
      setMessage(error.message || "Login failed");
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-dark-page">
      <div className="form-card">
        <h1>Login</h1>
        <p>Access your EV charging account</p>

        {message && (
          <div className={`form-message ${messageType}`}>{message}</div>
        )}

        <form onSubmit={handleLogin}>
          <label>Username</label>
          <input
            type="text"
            name="username"
            placeholder="Enter username"
            value={formData.username}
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

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="auth-footer-links">
          <p>
            Don’t have an account?{" "}
            <Link to="/signup" className="highlight-link">
              Sign Up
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

export default Login;