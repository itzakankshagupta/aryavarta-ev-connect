import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("loggedInUser") || 
                      localStorage.getItem("user") || 
                      localStorage.getItem("currentUser");
                      
      const loggedInUser = rawUser ? JSON.parse(rawUser) : null;

      if (loggedInUser) {
        setUser(loggedInUser);
        const userId = loggedInUser.id || loggedInUser.userId; 
        
        if (userId) {
          fetch(`http://localhost:8080/api/users/${userId}`)
            .then((res) => {
              if (res.ok) return res.json();
              throw new Error("Unable to refresh profile status.");
            })
            .then((freshUserData) => {
              setUser(freshUserData);
              // Sync changes back to localStorage session state
              localStorage.setItem("loggedInUser", JSON.stringify(freshUserData));
              // Also sync alternative key to keep MyBookings in sync
              localStorage.setItem("user", JSON.stringify(freshUserData)); 
            })
            .catch((err) => console.warn("Using cached session data:", err));
        }
      }
    } catch (error) {
      console.error("Failed to parse user session:", error);
      setUser(null);
    }
  }, []);

  const myBookings = useMemo(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("myBookings")) || [];
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      console.error("Failed to read bookings:", error);
      return [];
    }
  }, []);

  const bookingStats = useMemo(() => {
    const upcoming = myBookings.filter(
      (item) => String(item.status || "Upcoming").toLowerCase() === "upcoming"
    ).length;

    const completed = myBookings.filter(
      (item) => String(item.status || "").toLowerCase() === "completed"
    ).length;

    const cancelled = myBookings.filter(
      (item) => String(item.status || "").toLowerCase() === "cancelled"
    ).length;

    return {
      total: myBookings.length,
      upcoming,
      completed,
      cancelled,
    };
  }, [myBookings]);

  const displayName = user?.fullName || user?.name || user?.username || "User";
  const isBlocked = user?.isBlocked === true || user?.blocked === true;

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("user");
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-top-navbar">
        <div className="dashboard-top-navbar-right">
          <button onClick={() => navigate("/home")} disabled={isBlocked}>Home</button>
          <button onClick={() => navigate("/about")}>About</button>
          <button onClick={() => navigate("/contact")}>Contact Us</button>
        </div>
      </div>

      {isBlocked && (
        <div style={{
          backgroundColor: "#7f1d1d",
          color: "#fca5a5",
          padding: "16px",
          textAlign: "center",
          fontWeight: "bold",
          borderBottom: "4px solid #dc3545",
          fontSize: "1.05rem",
          letterSpacing: "0.5px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)"
        }}>
          ⚠️ Account Suspended: Your booking access is blocked due to excessive cancellations (exceeded 5 limits). Please clear outstanding penalty fees to restore service.
        </div>
      )}

      <div className="dashboard-panel" style={{ position: "relative" }}>
        {isBlocked && (
          <div style={{
            position: "absolute",
            top: 0, left: 0, width: "100%", height: "100%",
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(3px)",
            borderRadius: "12px",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "auto"
          }}>
            <div style={{
              backgroundColor: "#1e293b",
              color: "#fff",
              padding: "24px 32px",
              borderRadius: "8px",
              textAlign: "center",
              border: "1px solid #451a03",
              boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
              maxWidth: "400px"
            }}>
              <h3 style={{ color: "#ef4444", marginTop: 0 }}>Panel Actions Locked</h3>
              <p style={{ fontSize: "0.9rem", color: "#94a3b8", margin: "8px 0 16px 0" }}>
                You can still view summaries or log out, but slot reservations are suspended.
              </p>
              <button 
                onClick={handleLogout}
                style={{
                  backgroundColor: "#dc3545", color: "#fff", border: "none", 
                  padding: "8px 16px", borderRadius: "4px", cursor: "pointer", fontWeight: "600"
                }}
              >
                Sign Out / Switch Account
              </button>
            </div>
          </div>
        )}

        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-brand-title">Aryavarta EV Connect</h1>
            <p>Smart EV Charging Dashboard</p>
          </div>

          <button className="dashboard-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="dashboard-body">
          <h2>Welcome, {displayName}</h2>
          <p>Manage your EV charging activity from one place.</p>

          {user?.pendingPenaltyFees > 0 && (
            <div style={{
              marginTop: "16px",
              padding: "12px",
              backgroundColor: "rgba(220, 53, 69, 0.15)",
              borderLeft: "4px solid #dc3545",
              borderRadius: "4px",
              color: "#fca5a5"
            }}>
              <strong>Outstanding Dues:</strong> You have an accumulated cancellation penalty balance of <strong>₹{user.pendingPenaltyFees}</strong>.
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px",
              marginTop: "24px",
              marginBottom: "28px",
            }}
          >
            <div className="details-card">
              <h3>Total Bookings</h3>
              <p style={{ fontSize: "28px", fontWeight: "800" }}>
                {bookingStats.total}
              </p>
            </div>

            <div className="details-card">
              <h3>Upcoming</h3>
              <p style={{ fontSize: "28px", fontWeight: "800" }}>
                {bookingStats.upcoming}
              </p>
            </div>

            <div className="details-card">
              <h3>Completed</h3>
              <p style={{ fontSize: "28px", fontWeight: "800" }}>
                {bookingStats.completed}
              </p>
            </div>

            <div className="details-card">
              <h3>Cancelled</h3>
              <p style={{ fontSize: "28px", fontWeight: "800" }}>
                {bookingStats.cancelled}
              </p>
            </div>
          </div>

          <div className="dashboard-buttons">
            <button onClick={() => navigate("/my-bookings")}>My Bookings</button>
            <button onClick={() => navigate("/profile")}>Update Profile</button>
            <button onClick={() => navigate("/history")}>History</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;