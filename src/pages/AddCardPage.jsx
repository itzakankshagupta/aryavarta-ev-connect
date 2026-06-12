import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

const inputStyle = {
  width: "100%",
  padding: "18px 16px",
  borderRadius: "18px",
  border: "1px solid #e0e3e8",
  fontSize: "16px",
  outline: "none",
  background: "#fff",
};

function AddCardPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;
  const summary = location.state?.summary;

  const [form, setForm] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    nameOnCard: "",
    cardNickname: "",
    secureCard: false,
  });

  const total = summary?.toPay || 0;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleProceed = () => {
    if (!form.cardNumber || !form.expiry || !form.cvv || !form.nameOnCard) {
      alert("Please fill all required card details.");
      return;
    }

    navigate("/payment-options", {
      state: {
        booking,
        summary,
        selectedMethod: "Card",
      },
    });
  };

  return (
    <div className="payment-page light-payment-page">
      <div className="payment-shell narrow-shell">
        <div className="payment-options-header">
          <button className="back-arrow-btn" onClick={() => navigate(-1)}>
            ←
          </button>
          <div>
            <h1>Add New Card</h1>
            <p>1 item • Total: ₹{total}</p>
          </div>
        </div>

        <div className="payment-option-block">
          <div style={{ display: "grid", gap: "18px" }}>
            <input
              type="text"
              name="cardNumber"
              placeholder="Card Number"
              value={form.cardNumber}
              onChange={handleChange}
              style={inputStyle}
            />

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
              <input
                type="text"
                name="expiry"
                placeholder="Valid Through (MM/YY)"
                value={form.expiry}
                onChange={handleChange}
                style={inputStyle}
              />
              <input
                type="password"
                name="cvv"
                placeholder="CVV"
                maxLength="4"
                value={form.cvv}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <input
              type="text"
              name="nameOnCard"
              placeholder="Name on Card"
              value={form.nameOnCard}
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="text"
              name="cardNickname"
              placeholder="Card Nickname (for easy identification)"
              value={form.cardNickname}
              onChange={handleChange}
              style={inputStyle}
            />

            <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <input
                type="checkbox"
                name="secureCard"
                checked={form.secureCard}
                onChange={handleChange}
              />
              <span>Secure this card. Why is it important?</span>
            </label>

            <button className="pay-green-btn" onClick={handleProceed}>
              Proceed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddCardPage;