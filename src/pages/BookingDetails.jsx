import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../App.css";

function BookingDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [currentBooking, setCurrentBooking] = useState(null);
  const stateData = location.state || null;
  
  const dbBooking = currentBooking || stateData?.booking;
  const initialUnits = dbBooking?.unitsConsumed !== undefined ? dbBooking.unitsConsumed : 1; 
  
  const [customUnits, setCustomUnits] = useState(initialUnits);
  const RATE_PER_UNIT = 8;

  const loggedInUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || 
             JSON.parse(localStorage.getItem("currentUser")) || 
             JSON.parse(localStorage.getItem("profile")) || {};
    } catch (e) {
      return {};
    }
  }, []);

  const dynamicName = loggedInUser.fullName || loggedInUser.name || "Guest User";
  const dynamicUsername = loggedInUser.username || loggedInUser.email?.split('@')[0] || "guest_user";
  const dynamicVehicle = loggedInUser.vehicleModel || "EV Vehicle";
  const dynamicRegNo = loggedInUser.registrationNo || "Not Provided";

  // 2. DYNAMIC TIMESTAMPS GENERATION (Real-Time Layout Engine)
  const dynamicTimeMeta = useMemo(() => {
    const transactionDate = dbBooking?.timestamp ? new Date(dbBooking.timestamp) : new Date();
    const startTime = new Date(transactionDate.getTime() - 55 * 60 * 1000);
    
    return {
      receiptNo: dbBooking?.receiptNo || `AH-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      dateStr: transactionDate.toLocaleDateString('en-IN'),
      timeStr: transactionDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
      startTimeStr: startTime.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' }),
      endTimeStr: transactionDate.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' }),
      duration: "55 min"
    };
  }, [dbBooking]);

  const booking = useMemo(() => {
    if (!dbBooking) return null;

    const units = customUnits === "" ? 0 : Number(customUnits); 
    const chargingFee = units * RATE_PER_UNIT; 
    const usageFee = Number(dbBooking.usageFee) || 20;
    const platformFee = Number(dbBooking.platformFee) || 10;
    const gstCharges = Number(dbBooking.gstCharges) || 10;
    
    const finalAmount = chargingFee + usageFee + platformFee + gstCharges;

    return {
      ...dbBooking,
      stationName: dbBooking.stationName || "EV Charging Station",
      chargerType: dbBooking.chargerType || "Standard Fast Charger",
      connectorType: dbBooking.connectorType || "Standard CCS2",
      powerRating: dbBooking.powerRating || "Standard",
      bookingId: dbBooking.bookingId || dbBooking.id || `BK-${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      unitsConsumed: units,
      chargingFee,
      usageFee,
      platformFee,
      gstCharges,
      amount: finalAmount
    };
  }, [dbBooking, customUnits]);

const isPaid = 
  booking?.paymentStatus === "Paid" || 
  booking?.paymentStatus === "Success" || 
  booking?.status === "Completed" || 
  String(booking?.paymentStatus).toLowerCase() === "paid";

  const handleButtonClick = () => {
    if (!booking) return;

    if (isPaid) {
      window.location.href = `http://localhost:5000/api/receipt/download/${booking.bookingId}`;
    } else {
      navigate("/payment", { 
        state: { 
          booking: { 
            ...booking, 
            fullName: dynamicName, 
            username: dynamicUsername,
            upiId: `${dynamicUsername}@upi` 
          } 
        } 
      });
    }
  };

  if (!booking) {
    return <div style={{ padding: "40px", color: "#fff", background: "#0a0f1d", minHeight: "100vh" }}>Booking not found.</div>;
  }

  return (
    <div className="details-page" style={{ background: "#060b16", minHeight: "100vh", color: "#fff", padding: "20px 15px" }}>
      <div className="details-shell" style={{ maxWidth: "850px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>
            {isPaid ? "Transaction Completed" : "Booking Details"}
          </h1>
          <button 
            onClick={() => navigate(-1)} 
            style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "6px", cursor: "pointer" }}
          >
            Back
          </button>
        </div>

        {!isPaid && (
          <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "24px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <h2 style={{ fontSize: "24px", color: "#fff", marginBottom: "4px" }}>{booking.stationName}</h2>
            <p style={{ color: "#00d2ff", margin: "0 0 20px 0", fontSize: "14px" }}>ID: {booking.bookingId}</p>
            
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px", fontSize: "16px" }}>
              <span>Enter Required Energy:</span>
              <input 
                type="number"
                value={customUnits} 
                onChange={(e) => setCustomUnits(e.target.value === "" ? "" : Number(e.target.value))}
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid #00d2ff",
                  color: "#fff",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  width: "80px",
                  textAlign: "center",
                  fontSize: "16px",
                  outline: "none"
                }}
              />
              <span style={{ color: "rgba(255,255,255,0.7)" }}>kWh energy consumption @ ₹{RATE_PER_UNIT}/kWh</span>
            </div>

            {/* Block Layout display fields */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "30px" }}>
              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>User Account</div>
                <div style={{ fontSize: "16px", fontWeight: "bold" }}>{dynamicName}</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>Username</div>
                <div style={{ fontSize: "16px", fontWeight: "bold" }}>{dynamicUsername}</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>Status</div>
                <div style={{ fontSize: "16px", fontWeight: "bold" }}>{booking.status || "Upcoming"}</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>Payment Status</div>
                <div style={{ fontSize: "16px", fontWeight: "bold" }}>Pending</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>Total Amount</div>
                <div style={{ fontSize: "16px", fontWeight: "bold", color: "#00ff88" }}>₹{booking.amount}</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px", borderRadius: "12px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>Payment Method</div>
                <div style={{ fontSize: "16px", fontWeight: "bold" }}>Pay at station</div>
              </div>
            </div>

            <button 
              onClick={handleButtonClick}
              style={{ width: "100%", background: "#00d2ff", color: "#060b16", border: "none", padding: "16px", borderRadius: "30px", fontSize: "16px", fontWeight: "bold", cursor: "pointer" }}
            >
              Proceed to Payment
            </button>
          </div>
        )}

        {isPaid && (
          <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
            
            {/* Top Gateway Success Card Layout */}
            <div style={{ background: "rgba(255, 255, 255, 0.02)", borderRadius: "16px", padding: "30px", display: "flex", flexDirection: "column", alignItems: "center", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ background: "rgba(0,210,255,0.08)", color: "#00d2ff", width: "56px", height: "56px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", marginBottom: "15px" }}>✓</div>
              <h2 style={{ fontSize: "24px", fontWeight: "bold", margin: "0 0 6px 0" }}>Payment Successful</h2>
              <p style={{ color: "#00d2ff", fontWeight: "600", margin: "0 0 20px 0", fontSize: "16px" }}>₹{booking.amount} paid successfully</p>
              
              <div style={{ width: "100%", maxWidth: "400px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "15px", fontSize: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span style={{ color: "rgba(255,255,255,0.5)" }}>Booking ID</span><span style={{ fontWeight: "bold" }}>{booking.bookingId}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span style={{ color: "rgba(255,255,255,0.5)" }}>Station</span><span style={{ fontWeight: "bold" }}>{booking.stationName}</span></div>
              </div>
            </div>

            <div style={{ background: "#ffffff", color: "#1e293b", borderRadius: "12px", padding: "35px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
              
              {/* Receipt Main Invoice Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #e2e8f0", paddingBottom: "15px", marginBottom: "20px" }}>
                <div>
                  <div style={{ color: "#0052cc", fontSize: "24px", fontWeight: "800", letterSpacing: "0.3px" }}>⚡ ARYAVARTA EV CONNECT</div>
                  <div style={{ fontSize: "10px", color: "#64748b", fontWeight: "700", letterSpacing: "1px", marginTop: "2px" }}>POWERING THE FUTURE</div>
                </div>
                <div style={{ border: "2px solid #10b981", color: "#10b981", fontWeight: "800", padding: "5px 15px", borderRadius: "6px", fontSize: "14px" }}>PAID</div>
              </div>

              <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginBottom: "16px" }}>CHARGING BILL RECEIPT</div>

              {/* Unique Transaction Tracking Line */}
              <div style={{ display: "flex", gap: "50px", fontSize: "12px", marginBottom: "25px", borderBottom: "1px dashed #e2e8f0", paddingBottom: "15px" }}>
                <div><span style={{ color: "#64748b" }}>Receipt No:</span> <strong style={{ color: "#0f172a" }}>{dynamicTimeMeta.receiptNo}</strong></div>
                <div><span style={{ color: "#64748b" }}>Date:</span> <strong style={{ color: "#0f172a" }}>{dynamicTimeMeta.dateStr}</strong></div>
                <div><span style={{ color: "#64748b" }}>Time:</span> <strong style={{ color: "#0f172a" }}>{dynamicTimeMeta.timeStr}</strong></div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "25px", borderBottom: "1px dashed #e2e8f0", paddingBottom: "25px" }}>
                
                <div>
                  <div style={{ color: "#0052cc", fontSize: "12px", fontWeight: "700", marginBottom: "12px", textTransform: "uppercase" }}>👤 Customer Details</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Full Name:</span><strong style={{ color: "#1e293b" }}>{dynamicName}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Username:</span><strong style={{ color: "#1e293b" }}>{dynamicUsername}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Vehicle Model:</span><strong style={{ color: "#1e293b" }}>{dynamicVehicle}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Registration No:</span><strong style={{ color: "#1e293b" }}>{dynamicRegNo}</strong></div>
                </div>

                <div>
                  <div style={{ color: "#0052cc", fontSize: "12px", fontWeight: "700", marginBottom: "12px", textTransform: "uppercase" }}>📍 Station Details</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Station Location:</span><strong style={{ color: "#1e293b" }}>{booking.stationName}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Charger Type:</span><strong style={{ color: "#1e293b" }}>{booking.chargerType}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Connector Type:</span><strong style={{ color: "#1e293b" }}>{booking.connectorType}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Power Rating:</span><strong style={{ color: "#1e293b" }}>{booking.powerRating}</strong></div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "20px" }}>
                
                <div>
                  <div style={{ color: "#0052cc", fontSize: "12px", fontWeight: "700", marginBottom: "12px", textTransform: "uppercase" }}>⚙️ Session Details</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Session ID:</span><strong style={{ color: "#1e293b" }}>SES-{dynamicTimeMeta.receiptNo.split('-')[1]}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Start Time:</span><strong style={{ color: "#1e293b" }}>{dynamicTimeMeta.startTimeStr}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>End Time:</span><strong style={{ color: "#1e293b" }}>{dynamicTimeMeta.endTimeStr}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Total Duration:</span><strong style={{ color: "#1e293b" }}>{dynamicTimeMeta.duration}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "3px 0" }}><span style={{ color: "#64748b" }}>Energy Consumed:</span><strong style={{ color: "#1e293b" }}>{booking.unitsConsumed} kWh</strong></div>
                </div>

                <div>
                  <div style={{ color: "#0052cc", fontSize: "12px", fontWeight: "700", marginBottom: "12px", textTransform: "uppercase" }}>₹ Cost Breakdown</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "5px 0", borderBottom: "1px solid #f1f5f9" }}><span style={{ color: "#64748b" }}>Charging Base Fee ({booking.unitsConsumed} kWh × ₹{RATE_PER_UNIT})</span><strong style={{ color: "#1e293b" }}>₹{booking.chargingFee}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "5px 0", borderBottom: "1px solid #f1f5f9" }}><span style={{ color: "#64748b" }}>Station Usage Fee</span><strong style={{ color: "#1e293b" }}>₹{booking.usageFee}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "5px 0", borderBottom: "1px solid #f1f5f9" }}><span style={{ color: "#64748b" }}>Platform Services Fee</span><strong style={{ color: "#1e293b" }}>₹{booking.platformFee}</strong></div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "5px 0", borderBottom: "1px solid #f1f5f9" }}><span style={{ color: "#64748b" }}>GST & Applicable Taxes</span><strong style={{ color: "#1e293b" }}>₹{booking.gstCharges}</strong></div>
                  
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "12px 15px", marginTop: "15px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#0f172a" }}>Total Paid Amount</span>
                    <span style={{ fontSize: "20px", fontWeight: "800", color: "#0052cc" }}>₹{booking.amount}</span>
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: "#f8fafc", borderRadius: "6px", padding: "12px", display: "flex", justifyContent: "space-between", fontSize: "12px", border: "1px solid #e2e8f0", marginTop: "15px" }}>
                <div>💳 <span style={{ color: "#64748b" }}>Payment Gateway:</span> <strong>Digital Payment ({dynamicUsername})</strong></div>
                <div>✔️ <span style={{ color: "#64748b" }}>Transaction Status:</span> <strong style={{ color: "#10b981" }}>Success</strong></div>
              </div>

              <div style={{ textAlign: "center", fontSize: "11px", color: "#94a3b8", marginTop: "25px", fontWeight: "500", lineHeight: "1.5" }}>
                Thank you for choosing Aryavarta EV Connect.<br /><strong>Drive Green. Drive the Future.</strong>
              </div>

            </div>

            <button 
              onClick={handleButtonClick}
              style={{ width: "100%", background: "#00d2ff", color: "#060b16", border: "none", padding: "16px", borderRadius: "30px", fontSize: "16px", fontWeight: "bold", cursor: "pointer", boxShadow: "0 4px 14px rgba(0,210,255,0.3)" }}
            >
              Download Receipt
            </button>

            <button 
              onClick={() => navigate("/dashboard")}
              style={{ width: "100%", background: "transparent", color: "#00d2ff", border: "2px solid #00d2ff", padding: "14px", borderRadius: "30px", fontSize: "15px", fontWeight: "bold", cursor: "pointer" }}
            >
              Go to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default BookingDetails;