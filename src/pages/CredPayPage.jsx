import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../App.css";

const credMethods = [
  {
    id: "CRED PAY",
    title: "CRED Pay",
    subtitle: "Pay through CRED",
    offer: "Up to ₹50 cashback",
    icon: "C",
  },
  {
    id: "CRED UPI",
    title: "CRED UPI",
    subtitle: "Instant UPI payment",
    offer: "Enter UPI ID to continue",
    icon: "U",
  },
  {
    id: "CRED Wallet",
    title: "CRED Wallet",
    subtitle: "Fast one tap payment",
    offer: "Use mobile linked wallet",
    icon: "W",
  },
];

function CredPayPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking || null;
  const summary = location.state?.summary || null;
  const payableAmount = Number(location.state?.payableAmount || summary?.toPay || 0);

  const [selectedCredMethod, setSelectedCredMethod] = useState("CRED PAY");
  const [credUpiId, setCredUpiId] = useState("");
  const [walletMobile, setWalletMobile] = useState("");

  if (!booking || !summary) {
    return (
      <div className="payment-page light-payment-page">
        <div className="payment-shell narrow-shell">
          <div className="pay-summary-card">
            <h2>No CRED payment data found</h2>
            <button
              className="pay-green-btn"
              onClick={() => navigate("/payment-options")}
              type="button"
            >
              Back to Payment Options
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleCredPayment = () => {
    if (selectedCredMethod === "CRED UPI" && !credUpiId.trim()) {
      alert("Please enter your CRED UPI ID first.");
      return;
    }

    if (selectedCredMethod === "CRED Wallet" && !walletMobile.trim()) {
      alert("Please enter your wallet mobile number first.");
      return;
    }

    navigate("/payment-options", {
      state: {
        booking,
        summary,
        selectedMethod: selectedCredMethod,
        fromCredPage: true,
        credUpiId,
        walletMobile,
      },
    });
  };

  return (
    <div className="payment-page light-payment-page">
      <div className="payment-shell narrow-shell">
        <div className="payment-options-header">
          <button
            className="back-arrow-btn"
            onClick={() => navigate(-1)}
            type="button"
          >
            ←
          </button>

          <div>
            <h1>CRED Pay</h1>
            <p>1 item • Total: ₹{payableAmount}</p>
          </div>
        </div>

        <div className="cred-pay-card">
          <div className="cred-pay-head">
            <div className="cred-logo-badge">C</div>
            <div>
              <h2>CRED payment options</h2>
              <p>Choose your preferred CRED method</p>
            </div>
          </div>

          <div className="cred-method-list">
            {credMethods.map((method) => (
              <label className="cred-method-row" key={method.id}>
                <div className="cred-method-left">
                  <div className="cred-method-icon">{method.icon}</div>

                  <div className="cred-method-text">
                    <h3>{method.title}</h3>
                    <p>{method.subtitle}</p>
                    <span>{method.offer}</span>
                  </div>
                </div>

                <input
                  type="radio"
                  name="credMethod"
                  checked={selectedCredMethod === method.id}
                  onChange={() => setSelectedCredMethod(method.id)}
                />
              </label>
            ))}
          </div>

          {selectedCredMethod === "CRED UPI" && (
            <div style={{ marginTop: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontWeight: 700,
                  marginBottom: "8px",
                  color: "#1f2a35",
                }}
              >
                Enter CRED UPI ID
              </label>
              <input
                type="email"
                value={credUpiId}
                onChange={(e) => setCredUpiId(e.target.value)}
                placeholder="example@upi"
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "16px",
                  border: "1px solid #d8dde2",
                  fontSize: "15px",
                  outline: "none",
                  background: "#ffffff",
                }}
              />
            </div>
          )}

          {selectedCredMethod === "CRED Wallet" && (
            <div style={{ marginTop: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontWeight: 700,
                  marginBottom: "8px",
                  color: "#1f2a35",
                }}
              >
                Enter Wallet Mobile Number
              </label>
              <input
                type="tel"
                value={walletMobile}
                onChange={(e) => setWalletMobile(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter mobile number"
                maxLength={10}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "16px",
                  border: "1px solid #d8dde2",
                  fontSize: "15px",
                  outline: "none",
                  background: "#ffffff",
                }}
              />
            </div>
          )}

          <div className="cred-pay-summary-box">
            <div className="cred-summary-row">
              <span>Payable Amount</span>
              <strong>₹{payableAmount}</strong>
            </div>

            <div className="cred-summary-row">
              <span>Selected Method</span>
              <strong>{selectedCredMethod}</strong>
            </div>

            {selectedCredMethod === "CRED UPI" && credUpiId.trim() && (
              <div className="cred-summary-row">
                <span>UPI ID</span>
                <strong>{credUpiId}</strong>
              </div>
            )}

            {selectedCredMethod === "CRED Wallet" && walletMobile.trim() && (
              <div className="cred-summary-row">
                <span>Wallet Mobile</span>
                <strong>{walletMobile}</strong>
              </div>
            )}
          </div>

          <button
            className="pay-green-btn cred-pay-action-btn"
            onClick={handleCredPayment}
            type="button"
          >
            Continue with {selectedCredMethod} • ₹{payableAmount}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CredPayPage;