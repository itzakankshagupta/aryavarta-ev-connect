import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SiGooglepay } from "react-icons/si"; 
import { FaRegCreditCard, FaRegBuilding, FaWallet } from "react-icons/fa"; 
import "../App.css";

const PaytmIcon = () => ( 
  <img 
    src="https://cdn.worldvectorlogo.com/logos/paytm-1.svg" 
    alt="Paytm" 
    style={{ width: "62px", height: "20px", objectFit: "contain", display: "block" }} 
  />
);

const PhonePeIcon = () => (
  <div style={{ width: "34px", height: "34px", backgroundColor: "#5f259f", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", flexShrink: 0, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
    <span style={{ color: "#ffffff", fontFamily: "'Noto Sans Devanagari', 'Inter', sans-serif", fontSize: "16px", fontWeight: "700", lineHeight: "1", userSelect: "none", paddingBottom: "2px", paddingLeft: "1px" }}>पे</span>
  </div>
);

const BhimIcon = () => (
  <div style={{ display: "flex", alignItems: "center", fontStyle: "italic", fontWeight: "900", fontSize: "17px", fontFamily: "sans-serif", letterSpacing: "0.2px" }}>
    <span style={{ color: "#FF9933" }}>BH</span>
    <span style={{ color: "#138808" }}>IM</span>
    <span style={{ color: "#000080", marginLeft: "3px", fontSize: "10px", fontWeight: "bold", fontStyle: "normal", alignSelf: "flex-end", marginBottom: "1px" }}>UPI</span>
  </div>
);

const AmazonPayIcon = () => (
  <div style={{ width: "75px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg viewBox="0 0 120 40" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <text x="2" y="26" fill="#000000" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="19">amazon</text>
      <text x="74" y="26" fill="#FF9900" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="19">pay</text>
      <path d="M15 33 Q 46 40 76 33" fill="none" stroke="#FF9900" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="74,33 79,35 77,30" fill="#FF9900" />
    </svg>
  </div>
);

const CredIcon = () => (
  <div style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "2px", color: "#111827" }}>CRED</div>
);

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

function PaymentOptionsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [loggedInUser, setLoggedInUser] = useState({});
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    try {
      const user = localStorage.getItem("loggedInUser") || localStorage.getItem("user");
      if (user) {
        setLoggedInUser(JSON.parse(user));
      }
    } catch (e) {
      console.error("Error reading user profile", e);
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  const booking = useMemo(() => location.state?.booking || {}, [location.state]);

  const dynamicVehicle = useMemo(() => {
    return (
      loggedInUser?.vehicleModel || 
      loggedInUser?.carModel || 
      booking?.vehicleModel || 
      "EV Vehicle"
    );
  }, [loggedInUser, booking]);

  const dynamicVehicleNumber = useMemo(() => {
    return (
      loggedInUser?.vehicleRegistrationNumber || 
      loggedInUser?.vehicleNumber || 
      booking?.vehicleNumber || 
      ""
    );
  }, [loggedInUser, booking]);

  const dynamicUsername = useMemo(() => {
    return loggedInUser?.username || booking?.username || "user";
  }, [loggedInUser, booking]);

  const dynamicFullName = useMemo(() => {
    return loggedInUser?.fullName || booking?.userFullName || "Guest User";
  }, [loggedInUser, booking]);

  const computedSummary = useMemo(() => {
    return {
      rateValue: booking?.rateValue || 0,
      usageAmount: booking?.usageAmount || 0,
      platformFee: booking?.platformFee || 0,
      gstOther: booking?.gstOther || 0,
    };
  }, [booking]);

  const summary = useMemo(() => location.state?.summary || computedSummary, [location.state, computedSummary]);
  const selectedMethodFromState = useMemo(() => location.state?.selectedMethod || "Paytm", [location.state]);

  const [selectedMethod, setSelectedMethod] = useState(() => selectedMethodFromState.replace(" UPI", ""));
  const [upiId, setUpiId] = useState(""); 
  const [paymentDone, setPaymentDone] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showBillDetails, setShowBillDetails] = useState(false);
  const [showSuccessDetails, setShowSuccessDetails] = useState(false);

  useEffect(() => {
    if (location.state?.selectedMethod) {
      setSelectedMethod(location.state.selectedMethod.replace(" UPI", ""));
    }
  }, [location.state]);

  const isUpiValid = useMemo(() => {
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    return upiRegex.test(upiId.trim());
  }, [upiId]);

  const upiMethods = useMemo(() => ["Paytm", "PhonePe", "Google Pay", "BHIM", "Amazon Pay"], []);
  
  const targetBookingId = useMemo(() => {
    return booking?.bookingId || booking?.id || "";
  }, [booking]);

  const totalAmount = useMemo(() => Number(summary?.toPay || booking?.amount || 0), [summary, booking]);

  const upiAppsData = useMemo(() => [
    { id: "Paytm", title: "Paytm", subtitle: "Pay using Paytm UPI", logo: <PaytmIcon /> },
    { id: "PhonePe", title: "PhonePe", subtitle: "Pay using PhonePe UPI", logo: <PhonePeIcon /> },
    { id: "Google Pay", title: "Google Pay", subtitle: "Pay using Google Pay", logo: <SiGooglepay size={34} color="#4285F4" style={{ display: "block" }} /> },
    { id: "BHIM", title: "BHIM", subtitle: "Pay using BHIM UPI", logo: <BhimIcon /> },
    { id: "Amazon Pay", title: "Amazon Pay", subtitle: "Pay using Amazon Pay UPI", logo: <AmazonPayIcon /> }
  ], []);

  const otherMethodsData = useMemo(() => [
    { id: "Card", title: "Cards (Credit / Debit)", subtitle: "Visa, Mastercard, RuPay & more", icon: <FaRegCreditCard size={22} color="#475569" /> },
    { id: "NetBanking", title: "Net Banking", subtitle: "All major banks supported", icon: <FaRegBuilding size={22} color="#475569" /> },
    { id: "Wallet", title: "Wallets", subtitle: "Paytm Wallet, Mobikwik & more", icon: <FaWallet size={22} color="#475569" /> },
    { id: "Cred", title: "CRED Pay", subtitle: "Pay securely through CRED", icon: <CredIcon /> }
  ], []);

  const showUpiInput = useMemo(() => upiMethods.includes(selectedMethod), [upiMethods, selectedMethod]);

  const downloadReceiptHTML = (finalMethod) => {
    const dateObj = new Date();
    const formattedDate = dateObj.toLocaleDateString();
    const formattedTime = dateObj.toLocaleTimeString();

    const receiptHtmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Receipt - ${targetBookingId || "New"}</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #334155; margin: 40px auto; max-width: 750px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
        .header-container { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px dashed #cbd5e1; padding-bottom: 20px; margin-bottom: 25px; }
        .brand-title { color: #0056b3; font-size: 24px; font-weight: 800; letter-spacing: 0.5px; margin: 0; }
        .brand-sub { font-size: 11px; color: #64748b; text-transform: uppercase; margin-top: 4px; font-weight: 600; }
        .paid-badge { border: 3px solid #10b981; color: #10b981; font-weight: 900; font-size: 20px; padding: 6px 16px; border-radius: 8px; transform: rotate(-5deg); text-transform: uppercase; }
        .section-title { font-size: 15px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin: 25px 0 12px 0; }
        .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px; }
        .meta-item { display: flex; justify-content: space-between; padding: 2px 0; }
        .meta-label { color: #64748b; font-weight: 500; }
        .meta-value { color: #0f172a; font-weight: 600; text-align: right; }
        .breakdown-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
        .breakdown-table td { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
        .total-row { font-size: 16px; font-weight: 800; background-color: #f8fafc; border-top: 2px solid #e2e8f0; border-bottom: 2px solid #e2e8f0 !important; }
        .total-row td { padding: 12px 8px !important; color: #0f172a; }
    </style>
</head>
<body>
    <div class="header-container">
        <div>
            <h1 class="brand-title">⚡ ARYAVARTA EV CONNECT</h1>
            <div class="brand-sub">Powering The Future</div>
            <div style="margin-top: 15px; font-size: 14px;">
                <strong>CHARGING BILL RECEIPT</strong><br/>
                <span style="color:#64748b;">Receipt No:</span> ${targetBookingId || "Pending Sync"}<br/>
                <span style="color:#64748b;">Date:</span> ${formattedDate}<br/>
                <span style="color:#64748b;">Time:</span> ${formattedTime}
            </div>
        </div>
        <div class="paid-badge">PAID</div>
    </div>

    <div class="section-title">Customer Details</div>
    <div class="meta-grid">
        <div class="meta-item"><span class="meta-label">Full Name:</span><span class="meta-value">${dynamicFullName}</span></div>
        <div class="meta-item"><span class="meta-label">Username:</span><span class="meta-value">${dynamicUsername}</span></div>
        <div class="meta-item"><span class="meta-label">Vehicle Model:</span><span class="meta-value">${dynamicVehicle}</span></div>
        <div class="meta-item"><span class="meta-label">Registration No:</span><span class="meta-value">${dynamicVehicleNumber || "Not Provided"}</span></div>
    </div>

    <div class="section-title">Session Details</div>
    <div class="meta-grid">
        <div class="meta-item"><span class="meta-label">Station Location:</span><span class="meta-value">${booking?.stationName || "Unknown"}</span></div>
        <div class="meta-item"><span class="meta-label">Charger Type:</span><span class="meta-value">${booking?.chargerType || "Unknown"}</span></div>
        <div class="meta-item"><span class="meta-label">Slot:</span><span class="meta-value">${formatTimeSlot(booking?.slot)}</span></div>
    </div>

    <div class="section-title">Cost Breakdown</div>
    <table class="breakdown-table">
        <tr><td>Charging Base Fee</td><td style="text-align: right; font-weight: 600;">₹${summary?.rateValue || 0}</td></tr>
        <tr><td>Station Usage Fee</td><td style="text-align: right; font-weight: 600;">₹${summary?.usageAmount || 0}</td></tr>
        <tr><td>Platform Services Fee</td><td style="text-align: right; font-weight: 600;">₹${summary?.platformFee || 0}</td></tr>
        <tr><td>GST & Applicable Taxes</td><td style="text-align: right; font-weight: 600;">₹${summary?.gstOther || 0}</td></tr>
        <tr class="total-row"><td>Total Paid Amount</td><td style="text-align: right; font-weight: 900;">₹${totalAmount}</td></tr>
    </table>

    <div style="margin-top: 20px; font-size: 13px; color: #475569;">
        <strong>Payment Gateway:</strong> ${finalMethod}<br/>
        <strong>Transaction Status:</strong> Success
    </div>
</body>
</html>`;

    const blob = new Blob([receiptHtmlContent], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Receipt_${targetBookingId || Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const savePayment = async (methodName) => {
    setIsProcessingPayment(true);
    
    const finalBooking = {
      ...booking,
      id: targetBookingId !== "" ? targetBookingId : Date.now(),
      bookingId: targetBookingId !== "" ? targetBookingId : `BK-${Date.now().toString().slice(-6)}`,
      stationName: booking?.stationName || "",
      userFullName: dynamicFullName,
      username: dynamicUsername,
      vehicleModel: dynamicVehicle,
      carModel: dynamicVehicle, 
      vehicle_registration_number: dynamicVehicleNumber, 
      vehicleNumber: dynamicVehicleNumber, 
      amount: totalAmount,
      paymentStatus: "Paid",
      paymentMethod: methodName,
      status: "Upcoming",
      bookingDate: booking?.bookingDate || new Date().toISOString().split('T')[0], // Safe Date format
    };

    const existingBookings = JSON.parse(localStorage.getItem("myBookings")) || [];
    localStorage.setItem("myBookings", JSON.stringify([finalBooking, ...existingBookings]));
    localStorage.setItem("lastReceipt", JSON.stringify(finalBooking));

    try {
      const activeUserId = loggedInUser?.id || 1; 
      fetch(`http://localhost:8080/api/bookings/create?userId=${activeUserId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalBooking)
      }).catch(err => console.warn("Backend sync minor warning:", err)); 
    } catch (error) {
      console.warn("Backend sync failed safely:", error);
    } 
    
    setIsProcessingPayment(false);
    setPaymentDone(true);
  };

  const handleOtherMethod = (methodId) => {
    if (methodId === "Card") {
      navigate("/add-card", { state: { booking, summary } });
      return;
    }
    if (methodId === "NetBanking" || methodId === "Wallet") {
      navigate("/select-bank", { state: { booking, summary } });
      return;
    }
    if (methodId === "Cred") {
      navigate("/cred-pay", { state: { booking, summary } });
      return;
    }
  };

  const handleConfirmPay = () => {
    if (showUpiInput && !isUpiValid) {
      alert("Please enter a valid UPI ID first.");
      return;
    }
    const otherMethodObj = otherMethodsData.find(m => m.id === selectedMethod);
    const finalMethodName = showUpiInput 
      ? `${selectedMethod} (${upiId})` 
      : otherMethodObj 
      ? otherMethodObj.title 
      : selectedMethod;
      
    savePayment(finalMethodName);
  };

  if (paymentDone) {
    return (
      <div style={{ ...styles.container, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...styles.stationCard, maxWidth: "550px", width: "100%", flexDirection: "column", textAlign: "center", padding: "40px" }}>
          <div style={{ ...styles.stationIconBox, width: "76px", height: "76px", fontSize: "36px", margin: "0 auto 20px auto", backgroundColor: "#e6f2fe", color: "#008080" }}>✓</div>
          <h2 style={{ fontSize: "26px", fontWeight: "700" }}>Payment Successful</h2>
          <p style={{ marginTop: "12px", color: "#008080", fontWeight: 700, fontSize: "20px" }}>
            ₹{totalAmount} paid via {selectedMethod}
          </p>
          
          <div style={{ width: "100%", marginTop: "20px", textAlign: "left" }}>
            <button 
              type="button" 
              onClick={() => setShowSuccessDetails(!showSuccessDetails)} 
              style={{ color: "#008080", background: "none", border: "none", fontSize: "15px", cursor: "pointer", fontWeight: "700", padding: 0 }}
            >
              {showSuccessDetails ? "Hide details ▲" : "View details ▼"}
            </button>

            {showSuccessDetails && (
              <div style={{ marginTop: "15px", padding: "20px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", rowGap: "14px", alignItems: "center" }}>
                  <span style={{ color: "#64748b", fontWeight: "500", fontSize: "15px" }}>Booking ID</span>
                  <strong style={{ textAlign: "right", color: "#0f172a", fontSize: "15px" }}>{targetBookingId || "Pending Sync"}</strong>
                  
                  <span style={{ color: "#64748b", fontWeight: "500", fontSize: "15px" }}>Station</span>
                  <strong style={{ textAlign: "right", color: "#0f172a", fontSize: "15px" }}>{booking?.stationName || "Unknown"}</strong>
                  
                  <span style={{ color: "#64748b", fontWeight: "500", fontSize: "15px" }}>Vehicle</span>
                  <strong style={{ textAlign: "right", color: "#0f172a", fontSize: "15px" }}>{dynamicVehicle}</strong>
                </div>

                <button 
                  type="button" 
                  onClick={() => downloadReceiptHTML(`${selectedMethod} (${upiId || "User"})`)}
                  style={{ width: "100%", marginTop: "20px", backgroundColor: "#008080", color: "#fff", border: "none", padding: "12px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
                >
                  📥 Download Receipt
                </button>
              </div>
            )}
          </div>

          <div style={{ marginTop: "32px", display: "grid", width: "100%", gap: "16px" }}>
            <button style={styles.premiumConfirmButton} onClick={() => navigate("/my-bookings")} type="button">Go to Bookings</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button type="button" onClick={() => navigate(-1)} style={styles.backButton}>←</button>
        <div>
          <h1 style={styles.headerTitle}>Payment Options</h1>
          <p style={styles.headerSubtitle}>Charging Session • ₹{totalAmount}</p>
        </div>
      </div>

      {isLoadingUser ? (
        <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
          Loading your details securely...
        </div>
      ) : (
        <>
          <div style={styles.stationCard}>
            <div style={styles.stationCardLeft}>
              <div style={styles.stationIconBox}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#008080" stroke="#008080"/>
                </svg>
              </div>
              <div>
                <h3 style={styles.stationName}>{booking?.stationName || "Charging Station"}</h3>
                
                <p style={styles.stationMetaText}>
                  {booking?.chargerType || "AC / DC"} • <strong>{dynamicVehicle} {dynamicVehicleNumber !== "N/A" && dynamicVehicleNumber !== "" ? `(${dynamicVehicleNumber})` : ""}</strong>
                </p>
                
                <div style={styles.metaGrid}>
                  <span>📅 {booking?.bookingDate || new Date().toLocaleDateString()}</span>
                  <span>🕒 {formatTimeSlot(booking?.slot) || "Time Slot"}</span>
                  {targetBookingId && targetBookingId !== "" && <span style={styles.slotBadge}>ID: {targetBookingId}</span>}
                </div>
              </div>
            </div>
            <div style={styles.stationCardRight}>
              <span style={styles.amountLabel}>Amount</span>
              <h2 style={styles.amountValue}>₹{totalAmount}</h2>
              <button type="button" onClick={() => setShowBillDetails(!showBillDetails)} style={styles.viewDetailsToggle}>
                {showBillDetails ? "Hide details ▲" : "View details ▼"}
              </button>
            </div>
          </div>

          {showBillDetails && (
            <div style={styles.dropdownBillDrawer}>
              <div style={styles.drawerItem}><span>Charging Base Fee</span><strong>₹{summary?.rateValue || 0}</strong></div>
              <div style={styles.drawerItem}><span>Station Usage Fee</span><strong>₹{summary?.usageAmount || 0}</strong></div>
              <div style={styles.drawerItem}><span>Platform Services Fee</span><strong>₹{summary?.platformFee || 0}</strong></div>
              <div style={styles.drawerItem}><span>GST & Applicable Taxes</span><strong>₹{summary?.gstOther || 0}</strong></div>
            </div>
          )}

          <div style={styles.methodsSection}>
            <h4 style={styles.sectionLabelTitle}>UPI Apps <span style={styles.secureTag}>✓ 100% Secure Payments</span></h4>
            
            <div style={styles.methodGroupCard}>
              {upiAppsData.map((app) => {
                const isSelected = selectedMethod === app.id;
                return (
                  <div key={app.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <div 
                      onClick={() => setSelectedMethod(app.id)}
                      style={{ ...styles.methodRow, backgroundColor: isSelected ? "#f0fdfa" : "transparent" }}
                    >
                      <div style={styles.methodRowLeft}>
                        <div style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>
                          {app.logo}
                        </div>
                        <div>
                          <span style={{ ...styles.methodTitleText, fontSize: "16px" }}>{app.title}</span>
                          <p style={styles.methodSubtitleText}>{app.subtitle}</p>
                        </div>
                      </div>
                    </div>

                    {isSelected && showUpiInput && (
                      <div style={{ padding: "0px 24px 20px 88px" }}>
                        <input
                          type="text"
                          placeholder="Enter UPI ID (e.g. user@upi)"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          style={styles.inlineInputField}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p style={styles.otherMethodSeparator}>or pay using other methods</p>

            <div style={styles.methodGroupCard}>
              {otherMethodsData.map((method) => {
                const isSelected = selectedMethod === method.id;
                return (
                  <div key={method.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <div
                      onClick={() => handleOtherMethod(method.id)}
                      style={{ ...styles.methodRow, backgroundColor: isSelected ? "#f0fdfa" : "transparent" }}
                    >
                      <div style={styles.methodRowLeft}>
                        <div style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>
                          {method.icon}
                        </div>
                        <div>
                          <span style={{ ...styles.methodTitleText, fontSize: "16px" }}>{method.title}</span>
                          <p style={styles.methodSubtitleText}>{method.subtitle}</p>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        <span style={{ color: "#94a3b8", fontSize: "20px" }}>›</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div style={styles.stickyFooterBar}>
        <div style={styles.footerLayoutContainer}>
          <div>
            <span style={styles.footerPayableLabel}>Amount Payable</span>
            <h2 style={styles.footerPayableAmount}>₹{totalAmount}</h2>
          </div>
          <button 
            type="button" 
            onClick={handleConfirmPay} 
            style={{ ...styles.premiumConfirmButton, opacity: isProcessingPayment ? 0.7 : 1 }}
            disabled={isProcessingPayment}
          >
            {isProcessingPayment ? "Processing..." : `🔒 Confirm & Pay ₹${totalAmount}`}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { backgroundColor: "#f8fafc", color: "#0f172a", minHeight: "100vh", paddingBottom: "160px", fontFamily: "Inter, sans-serif" },
  header: { display: "flex", alignItems: "center", gap: "24px", padding: "24px 40px", backgroundColor: "#ffffff", borderBottom: "1px solid #e2e8f0" },
  backButton: { border: "1px solid #cbd5e1", backgroundColor: "#fff", borderRadius: "12px", width: "46px", height: "46px", fontSize: "20px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: "26px", fontWeight: "700", color: "#0f172a", margin: 0 },
  headerSubtitle: { fontSize: "15px", color: "#64748b", margin: "4px 0 0 0" },
  stationCard: { backgroundColor: "#ffffff", margin: "28px 40px", borderRadius: "16px", padding: "26px", border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" },
  stationCardLeft: { display: "flex", gap: "24px", alignItems: "center" },
  stationIconBox: { width: "68px", height: "68px", backgroundColor: "#e6f2f2", color: "#008080", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px" },
  stationName: { fontSize: "20px", fontWeight: "700", color: "#0f172a", margin: 0 },
  stationMetaText: { fontSize: "14px", color: "#64748b", margin: "4px 0" },
  metaGrid: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px", fontSize: "14px", color: "#475569", marginTop: "8px" },
  slotBadge: { backgroundColor: "#cceded", color: "#008080", padding: "2px 8px", borderRadius: "6px", fontSize: "12px", fontWeight: "600" },
  stationCardRight: { textAlign: "right" },
  amountLabel: { fontSize: "14px", color: "#64748b", display: "block" },
  amountValue: { fontSize: "28px", fontWeight: "800", color: "#0f172a", margin: "2px 0" },
  viewDetailsToggle: { color: "#008080", background: "none", border: "none", fontSize: "14px", cursor: "pointer", fontWeight: "600", padding: 0 },
  dropdownBillDrawer: { backgroundColor: "#fff", margin: "-20px 40px 28px 40px", borderRadius: "16px", padding: "20px 26px", border: "1px solid #e2e8f0" },
  drawerItem: { display: "flex", justifyContent: "space-between", fontSize: "15px", color: "#334155", padding: "6px 0" },
  methodsSection: { padding: "0 40px" },
  sectionLabelTitle: { fontSize: "18px", fontWeight: "700", color: "#1e293b", margin: "28px 0 14px 0", display: "flex", justifyContent: "space-between" },
  secureTag: { color: "#008080", fontSize: "14px", fontWeight: "600" },
  methodGroupCard: { backgroundColor: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", overflow: "hidden" },
  methodRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", cursor: "pointer" },
  methodRowLeft: { display: "flex", alignItems: "center", gap: "20px" },
  methodTitleText: { fontSize: "18px", fontWeight: "600", color: "#0f172a" },
  methodSubtitleText: { fontSize: "13px", color: "#64748b", marginTop: "2px" },
  inlineInputField: { width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "15px", outline: "none" },
  otherMethodSeparator: { textAlign: "center", margin: "32px 0 16px 0", color: "#64748b", fontSize: "15px", fontWeight: "500" },
  stickyFooterBar: { position: "fixed", bottom: 0, left: 0, right: 0, backgroundColor: "#ffffff", borderTop: "1px solid #e2e8f0", padding: "20px 40px", zIndex: 1000 },
  footerLayoutContainer: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  footerPayableLabel: { fontSize: "13px", color: "#64748b", display: "block" },
  footerPayableAmount: { fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: 0 },
  premiumConfirmButton: { background: "linear-gradient(90deg, #008080, #00a3a3)", color: "#ffffff", border: "none", borderRadius: "12px", padding: "14px 36px", fontSize: "16px", fontWeight: "700", cursor: "pointer" }
};

export default PaymentOptionsPage;