import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function HistoryPage() {
  const navigate = useNavigate();

  const historyItems = useMemo(() => {
    try {
      const historyLogs = JSON.parse(localStorage.getItem("historyLogs")) || [];
      const historyData = JSON.parse(localStorage.getItem("historyData")) || [];

      const normalizedLogs = Array.isArray(historyLogs)
        ? historyLogs.map((item) => ({
            id: item.id || Date.now() + Math.random(),
            title: item.title || "Activity",
            description: item.message || item.description || "No description",
            time: item.time || "-",
          }))
        : [];

      const normalizedHistoryData = Array.isArray(historyData)
        ? historyData.map((item) => ({
            id: item.id || Date.now() + Math.random(),
            title: item.title || "Activity",
            description: item.description || item.message || "No description",
            time: item.time || "-",
          }))
        : [];

      return [...normalizedHistoryData, ...normalizedLogs].sort((a, b) => {
        const numA = Number(a.id);
        const numB = Number(b.id);
        
        if (!isNaN(numA) && !isNaN(numB)) {
          return numB - numA; // Numeric sort
        }
        return String(b.id).localeCompare(String(a.id));
      });
    } catch (error) {
      console.error("Failed to load history:", error);
      return [];
    }
  }, []);

  return (
    <div className="history-page">
      <div className="history-shell">
        <div className="page-head">
          <h1>History</h1>
          <button type="button" onClick={() => navigate("/dashboard")}>
            Back
          </button>
        </div>

        {historyItems.length === 0 ? (
          <div className="empty-box">No history found.</div>
        ) : (
          <div className="history-list">
            {historyItems.map((item) => (
              <div className="history-card" key={item.id}>
                <h3>{item.title}</h3>
                <p style={{ marginTop: "8px", color: "#d7e5f1" }}>
                  {item.description}
                </p>
                <div className="history-time">{item.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HistoryPage;