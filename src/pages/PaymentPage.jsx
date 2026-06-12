import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../App.css";

const formatTimeSlot = (slot) => {
  if (!slot) return "-";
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

function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [userProfile, setUserProfile] = useState(null);

  const booking = useMemo(() => {
    return location.state?.booking || null;
  }, [location.state]);

  const [paymentMode, setPaymentMode] = useState("payNow");

  useEffect(() => {
    const userId = booking?.user?.id || booking?.userId;
    if (!userId) return;
    fetch(`http://localhost:8080/api/users/${userId}`) 
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Could not retrieve user context profiles.");
      })
      .then((data) => {
        setUserProfile(data);
      })
      .catch((err) => console.warn("Fallback to default penalty values:", err))
  }, [booking]);

  const pendingPenaltyFees = useMemo(() => {
    if (userProfile?.pendingPenaltyFees !== undefined) {
      return userProfile.pendingPenaltyFees;
    }
    if (booking?.user?.pendingPenaltyFees !== undefined) {
      return booking.user.pendingPenaltyFees;
    }
    return 0; 
  }, [userProfile, booking]);

  const summary = useMemo(() => {
    const baseChargingFee = Number(booking?.chargingFee) ?? 80;
    const usageFee = Number(booking?.usageFee) ?? 20;
    const platformFee = Number(booking?.platformFee) ?? 10;
    const dstOther = Number(booking?.gstCharges) ?? 10;
    const extraCharge = paymentMode === "payLater" ? 100 : 0;
    const total =
      baseChargingFee + usageFee + platformFee + dstOther + extraCharge + pendingPenaltyFees;

    return {
      rateLabel: "Charging Fee",
      rateValue: baseChargingFee,
      usageLabel: "Usage Fee",
      usageAmount: usageFee,
      platformFee,
      gstOther: dstOther,
      adjustmentLabel: paymentMode === "payLater" ? "Pay Later Charge" : "",
      adjustment: extraCharge,
      cancellationPenalty: pendingPenaltyFees, 
      toPay: total,
      paymentMode,
    };
  }, [paymentMode, pendingPenaltyFees, booking]); 

  if (!booking) {
    return (
      <div className="details-page">
        <div className="details-shell">
          <div className="details-card" style={{ textAlign: "center" }}>
            <h2 className="details-title">Payment details not found</h2>
            <button
              className="booking-tab active"
              type="button"
              onClick={() => navigate("/home")}
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const saveHistory = (title, description) => {
    const historyLogs = JSON.parse(localStorage.getItem("historyLogs")) || [];
    const historyData = JSON.parse(localStorage.getItem("historyData")) || [];

    const entry = {
      id: Date.now(),
      title,
      description,
      message: description,
      time: new Date().toLocaleString(),
    };

    localStorage.setItem("historyLogs", JSON.stringify([entry, ...historyLogs]));
    localStorage.setItem("historyData", JSON.stringify([entry, ...historyData]));
  };

  const handleContinue = () => {
    if (paymentMode === "payLater") {
      const payLaterBooking = {
        ...booking,
        amount: summary.toPay,
        paymentStatus: "Pending",
        paymentMethod: "Pay Later",
        status: "Upcoming",
        bookingId: booking.bookingId || `BK-${Date.now()}`,
        receiptNo: booking.receiptNo || `AEVC-${Date.now()}`,
      };

      const oldBookings = JSON.parse(localStorage.getItem("myBookings")) || [];
      oldBookings.unshift(payLaterBooking);
      localStorage.setItem("myBookings", JSON.stringify(oldBookings));
      localStorage.setItem("lastReceipt", JSON.stringify(payLaterBooking));

      saveHistory(
        "Pay Later Booking Confirmed",
        `Booking confirmed for ${payLaterBooking.stationName || "Charging Station"} with amount ₹${payLaterBooking.amount}`
      );

      alert("Pay Later booking confirmed successfully.");
      navigate("/my-bookings");
      return;
    }

    navigate("/payment-options", {
      state: {
        booking: {
          ...booking,
          amount: summary.toPay,
        },
        summary,
        selectedMethod: "Paytm", 
      },
    });
  };

  return (
    <div className="details-page">
      <div className="details-shell">
        <div className="page-head">
          <h1>Payment Summary</h1>
          <button
            type="button"
            onClick={() => navigate("/booking-details", { state: { booking } })}
          >
            Back
          </button>
        </div>

        <div className="details-card">
          <h2 className="details-title">Review Before Payment</h2>

          <div className="details-section">
            <h3>Booking Summary</h3>
            <div className="details-grid">
              <div className="details-item">
                <span>Station</span>
                <strong>{booking.stationName || "-"}</strong>
              </div>

              <div className="details-item">
                <span>City</span>
                <strong>{booking.city || "-"}</strong>
              </div>

              <div className="details-item">
                <span>Charger Type</span>
                <strong>{booking.chargerType || "-"}</strong>
              </div>

              <div className="details-item">
                <span>Slot</span>
                <strong>{formatTimeSlot(booking.slot)}</strong>
              </div>

              <div className="details-item">
                <span>Booking Date</span>
                <strong>{booking.bookingDate || "-"}</strong>
              </div>

              <div className="details-item">
                <span>Vehicle</span>
                <strong>{booking.vehicleModel || "-"}</strong>
              </div>
            </div>
          </div>

          <div className="details-section">
            <h3>Choose Payment Mode</h3>

            <div className="booking-tabs">
              <button
                type="button"
                className={`booking-tab ${paymentMode === "payNow" ? "active" : ""}`}
                onClick={() => setPaymentMode("payNow")}
              >
                Pay Now
              </button>

              <button
                type="button"
                className={`booking-tab ${paymentMode === "payLater" ? "active" : ""}`}
                onClick={() => setPaymentMode("payLater")}
              >
                Pay Later
              </button>
            </div>

            <p style={{ marginTop: "12px", color: "#d7e5f1" }}>
              {paymentMode === "payNow"
                ? "No extra charge applied."
                : "₹100 additional charge for pay later option."}
            </p>
          </div>

          {paymentMode === "payLater" && (
            <div className="details-section">
              <h3>Pay Later Information</h3>
              <p style={{ color: "#d7e5f1", marginTop: "10px" }}>
                You have selected <strong>Pay Later</strong>. Payment will be
                completed at the charging station. An additional ₹100
                convenience charge has been added.
              </p>
            </div>
          )}

          <div className="details-section">
            <h3>Bill Summary</h3>
            <div className="details-grid">
              <div className="details-item">
                <span>{summary.rateLabel}</span>
                <strong>₹{summary.rateValue}</strong>
              </div>

              <div className="details-item">
                <span>{summary.usageLabel}</span>
                <strong>₹{summary.usageAmount}</strong>
              </div>

              <div className="details-item">
                <span>Platform Fee</span>
                <strong>₹{summary.platformFee}</strong>
              </div>

              <div className="details-item">
                <span>GST & Other Charges</span>
                <strong>₹{summary.gstOther}</strong>
              </div>

              {summary.adjustment > 0 && (
                <div className="details-item">
                  <span>{summary.adjustmentLabel}</span>
                  <strong>₹{summary.adjustment}</strong>
                </div>
              )}

              {summary.cancellationPenalty > 0 && (
                <div className="details-item" style={{ borderLeft: "3px solid #dc3545", paddingLeft: "8px" }}>
                  <span style={{ color: "#f87171", fontWeight: "600" }}>Cancellation Penalty Balance</span>
                  <strong style={{ color: "#f87171" }}>₹{summary.cancellationPenalty}</strong>
                </div>
              )}

              <div className="details-item" style={{ borderTop: "1px solid #444", marginTop: "8px", paddingTop: "8px" }}>
                <span>Total Payable</span>
                <strong style={{ fontSize: "1.2rem", color: "#4ade80" }}>₹{summary.toPay}</strong>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "24px", textAlign: "center" }}>
            <button
              type="button"
              className="reserve-btn"
              onClick={handleContinue}
            >
              {paymentMode === "payLater"
                ? "Confirm Pay Later Booking"
                : "Continue to Payment Options"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentPage;