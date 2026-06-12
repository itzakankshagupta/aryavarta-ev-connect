import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const formatTimeSlot = (slot) => {
  if (!slot) return "No Slot Selected";
  if (slot.toLowerCase().includes("am") || slot.toLowerCase().includes("pm")) return slot;

  const parts = slot.split("-");
  if (parts.length !== 2) return slot;

  const formatPart = (timeStr) => {
    let [hourStr, minStr] = timeStr.trim().split(":");
    let hour = parseInt(hourStr, 10);
    let min = minStr ? minStr : "00";

    if (isNaN(hour)) return timeStr;
    if (hour >= 1 && hour <= 7) hour += 12;

    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const paddedHour = String(displayHour).padStart(2, '0');

    return `${paddedHour}:${min} ${ampm}`;
  };

  return `${formatPart(parts[0])} - ${formatPart(parts[1])}`;
};

function MyBookings() {
  const navigate = useNavigate();
  const [bookingsList, setBookingsList] = useState(() => {
    return JSON.parse(localStorage.getItem("myBookings")) || [];
  });

  const [activeTab, setActiveTab] = useState("Upcoming");
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState(null);
  
  const loggedInUser = useMemo(() => {
    return JSON.parse(localStorage.getItem("user")) || {};
  }, []);

  useEffect(() => {
    const now = new Date();
    let hasChanges = false;

    const updatedList = bookingsList.map(b => {
      if (b.status === "Cancelled" || b.status === "Completed") return b;

      let isPast = false;

      try {
        let year = now.getFullYear();
        let month = now.getMonth();
        let date = now.getDate();

        if (b.bookingDate) {
          if (b.bookingDate.includes("-")) {
            const parts = b.bookingDate.split("-");
            year = parseInt(parts[0], 10);
            month = parseInt(parts[1], 10) - 1;
            date = parseInt(parts[2], 10);
          } else if (b.bookingDate.includes("/")) {
            const parts = b.bookingDate.split("/");
            date = parseInt(parts[0], 10);
            month = parseInt(parts[1], 10) - 1;
            year = parseInt(parts[2], 10);

            if (month > 11) {
               month = parseInt(parts[0], 10) - 1;
               date = parseInt(parts[1], 10);
            }
          }
        }

        let endHour = 23;
        let endMinute = 59;

        if (b.slot && b.slot.includes("-")) {
          let endStr = b.slot.split("-")[1].trim().toLowerCase();
          endHour = parseInt(endStr.split(":")[0], 10) || 0;
          endMinute = parseInt(endStr.includes(":") ? endStr.split(":")[1] : "00", 10);

          let isPM = endStr.includes("pm");
          let isAM = endStr.includes("am");

          if (isPM && endHour < 12) endHour += 12;
          if (isAM && endHour === 12) endHour = 0;

          if (!isPM && !isAM && endHour >= 1 && endHour <= 7) {
            endHour += 12; 
          }
        }

        const slotEndTime = new Date(year, month, date, endHour, endMinute, 0);

        if (!isNaN(slotEndTime.getTime()) && now.getTime() > slotEndTime.getTime()) {
          isPast = true;
        }

      } catch (error) {
        console.error("Status check error", error);
      }

      if (isPast) {
        hasChanges = true;
        return { ...b, status: "Completed" };
      }

      return b;
    });

    if (hasChanges) {
      setBookingsList(updatedList);
      localStorage.setItem("myBookings", JSON.stringify(updatedList));
    }
  }, []); 

  const sortedBookings = useMemo(() => {
    return [...bookingsList]
      .filter(b => b.status === activeTab)
      .sort((a, b) => {
        if (a.status === "Upcoming" && b.status !== "Upcoming") return -1;
        if (a.status !== "Upcoming" && b.status === "Upcoming") return 1;
        return (b.bookingId || b.id) - (a.bookingId || a.id);
      });
  }, [bookingsList, activeTab]);

  const handleCancelClick = (bookingItem) => {
    const confirmBrowser = window.confirm("Are you sure you want to cancel this booking? A cancellation fee may apply.");
    if (confirmBrowser) {
      setSelectedBookingForCancel(bookingItem);
      setIsCancelModalOpen(true);
    }
  };

  const handleConfirmCancellation = () => {
    if (!selectedBookingForCancel) return;

    const uniqueIdToCancel = selectedBookingForCancel.bookingId || selectedBookingForCancel.id;

    if (!uniqueIdToCancel) {
      alert("Error: Could not find Booking ID.");
      setIsCancelModalOpen(false);
      return;
    }

    const cancelledCount = bookingsList.filter(b => b.status === "Cancelled").length;
    if (cancelledCount >= 5) {
      alert("Your account is suspended due to excessive cancellations (5+). Please contact support.");
      setIsCancelModalOpen(false);
      return;
    }

    const penaltyAmount = cancelledCount >= 3 ? 100 : 50; 
    const isAlreadyPaid = selectedBookingForCancel.paymentStatus === "Paid";

    if (isAlreadyPaid) {
      const refundAmt = (selectedBookingForCancel.amount || 97) - penaltyAmount;
      alert(`Success! ₹${penaltyAmount} deducted as penalty. ₹${refundAmt > 0 ? refundAmt : 0} will be refunded to your source account.`);
      
      finalizeCancellation(uniqueIdToCancel, "Refund Processed");
    } else {
      const existingDebt = Number(localStorage.getItem("userPenaltyDebt")) || 0;
      localStorage.setItem("userPenaltyDebt", existingDebt + penaltyAmount);
      
      alert(`Cancelled! Since payment was pending, a penalty of ₹${penaltyAmount} has been added to your account. This will be added to your NEXT booking bill.`);
      
      finalizeCancellation(uniqueIdToCancel, "Penalty Added to Debt");
    }

    setIsCancelModalOpen(false);
  };

  const finalizeCancellation = (targetId, subStatus) => {
    const updated = bookingsList.map(b => {
      const currentId = b.bookingId || b.id;
      
      if (targetId && currentId && currentId === targetId) {
        return { ...b, status: "Cancelled", cancellationRemark: subStatus };
      }
      
      return b;
    });

    localStorage.setItem("myBookings", JSON.stringify(updated));
    setBookingsList(updated);
  };

  const handleDirections = (bookingItem) => {
    const destination = encodeURIComponent(bookingItem.stationAddress || bookingItem.stationName);
    window.open(`https://www.google.com/maps/search/?api=1&query=${destination}`, "_blank");
  };

  return (
    <div style={{ backgroundColor: "#f4f7fe", minHeight: "100vh", padding: "20px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button 
          onClick={() => setActiveTab("Upcoming")}
          style={{ padding: "8px 20px", borderRadius: "20px", border: "none", background: activeTab === "Upcoming" ? "#4338ca" : "#e0e7ff", color: activeTab === "Upcoming" ? "white" : "#4338ca", fontWeight: "600", cursor: "pointer" }}
        >
          Upcoming
        </button>
        <button 
          onClick={() => setActiveTab("Completed")}
          style={{ padding: "8px 20px", borderRadius: "20px", border: "none", background: activeTab === "Completed" ? "#4338ca" : "#e0e7ff", color: activeTab === "Completed" ? "white" : "#4338ca", fontWeight: "600", cursor: "pointer" }}
        >
          Completed
        </button>
        <button 
          onClick={() => setActiveTab("Cancelled")}
          style={{ padding: "8px 20px", borderRadius: "20px", border: "none", background: activeTab === "Cancelled" ? "#4338ca" : "#e0e7ff", color: activeTab === "Cancelled" ? "white" : "#4338ca", fontWeight: "600", cursor: "pointer" }}
        >
          Cancelled
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {sortedBookings.length === 0 ? (
          <div style={{ textAlign: "center", color: "#64748b", marginTop: "40px", fontWeight: "500" }}>No {activeTab.toLowerCase()} bookings found.</div>
        ) : (
          sortedBookings.map((b) => (
            <div key={b.bookingId || b.id} style={{ background: "white", borderRadius: "24px", padding: "24px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0" }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                <span style={{ 
                  background: b.status === "Cancelled" ? "#fee2e2" : "#e0e7ff", 
                  color: b.status === "Cancelled" ? "#ef4444" : "#4338ca", 
                  padding: "6px 16px", borderRadius: "12px", fontWeight: "bold", fontSize: "14px" 
                }}>
                  {b.status}
                </span>
                <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "500" }}>
                  {b.paymentStatus === "Paid" ? "Payment Done" : "Pay Later"} • ₹{b.amount || 97}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {/* ⚡ PRO-UX: Added Time Slot directly opposite to Date for better readability */}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <label style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", fontWeight: "600" }}>Date</label>
                    <div style={{ fontSize: "18px", fontWeight: "800", color: "#1e293b", marginTop: "4px" }}>{b.bookingDate || new Date().toLocaleDateString()}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <label style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", fontWeight: "600" }}>Time Slot</label>
                    <div style={{ fontSize: "18px", fontWeight: "800", color: "#4338ca", marginTop: "4px" }}>{formatTimeSlot(b.slot)}</div>
                  </div>
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", fontWeight: "600" }}>Vehicle</label>
                    
                    <div style={{ fontSize: "18px", fontWeight: "800", color: "#1e293b", marginTop: "4px" }}>
                      {b.vehicleModel || loggedInUser.vehicleModel || "EV Vehicle"}
                    </div>
                    <div style={{ color: "#334155", fontWeight: "600", fontSize: "14px" }}>{b.stationName || "O by Tamara Trivandrum"}</div>
                    <div style={{ color: "#64748b", fontSize: "13px" }}>{b.stationAddress || "NH Service Road, Kerala"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <label style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", fontWeight: "600" }}>Reg No</label>
                    <div style={{ fontSize: "18px", fontWeight: "800", color: "#1e293b", marginTop: "4px" }}>
                      {b.registrationNumber || loggedInUser.vehicleNumber || "Not Provided"}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #f1f5f9", marginTop: "20px", paddingTop: "15px" }}>
                {b.status === "Upcoming" && (
                  <button style={{ background: "none", border: "none", fontWeight: "700", color: "#ef4444", cursor: "pointer", fontSize: "14px" }} onClick={() => handleCancelClick(b)}>Cancel</button>
                )}
                
                <button 
                  onClick={() => handleDirections(b)}
                  style={{ background: "none", border: "none", fontWeight: "700", color: "#4338ca", cursor: "pointer", fontSize: "14px" }}
                >
                  Directions
                </button>
                
                <button 
                  style={{ background: "none", border: "none", fontWeight: "700", color: "#2563eb", cursor: "pointer", fontSize: "14px" }} 
                  onClick={() => navigate("/booking-details", { state: { booking: b } })}
                >
                  View Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isCancelModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fdfdf7", padding: "30px", borderRadius: "24px", width: "90%", maxWidth: "420px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <h2 style={{ color: "#9d174d", marginTop: 0, fontSize: "22px", fontWeight: "700" }}>Confirm Cancellation</h2>
            <p style={{ color: "#374151", fontSize: "15px", margin: "10px 0 20px 0" }}>Are you sure you want to cancel this booking reference?</p>
            
            <div style={{ borderLeft: "4px solid #f43f5e", backgroundColor: "#fff1f2", padding: "15px", borderRadius: "8px", marginBottom: "25px" }}>
               <h4 style={{ margin: "0 0 8px 0", color: "#9f1239", fontSize: "14px", fontWeight: "700" }}>Cancellation Policy Reminder:</h4>
               <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#4b5563", lineHeight: "1.6" }}>
                 <li>Cancellations after 5 minutes of booking incur penalty fees (₹20 to ₹50).</li>
                 <li>Spamming will trigger **Premium Penalty Fees** (₹100).</li>
                 <li>More than 5 total account cancellations will trigger permanent suspension.</li>
               </ul>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "20px" }}>
              <button style={{ background: "none", border: "none", color: "#1f2937", fontWeight: "600", cursor: "pointer", fontSize: "15px" }} onClick={() => setIsCancelModalOpen(false)}>Keep Booking</button>
              <button style={{ backgroundColor: "#f43f5e", color: "white", border: "none", padding: "12px 24px", borderRadius: "12px", fontWeight: "bold", cursor: "pointer", fontSize: "15px" }} onClick={handleConfirmCancellation}>Confirm Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyBookings;