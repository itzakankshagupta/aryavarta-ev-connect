import { useLocation, useNavigate } from "react-router-dom";
import "../App.css";

const walletOptions = [
  "PhonePe Wallet",
  "Amazon Pay",
  "Mobikwik",
  "Freecharge",
  "Paytm Wallet",
  "Ola Money",
  "JioMoney",
];

const popularBanks = [
  "HDFC",
  "ICICI",
  "SBI",
  "Axis",
  "Kotak",
  "Yes",
];

const allBanks = [
  "Axis Bank", "Bank of India", "Bank of Maharashtra", "Central Bank Of India",
  "Corporation Bank", "Development Credit Bank", "Federal Bank", "HDFC Bank",
  "ICICI Netbanking", "Industrial Development Bank of India", "Indian Bank",
  "IndusInd Bank", "Indian Overseas Bank", "Jammu and Kashmir Bank",
  "Karnataka Bank", "Karur Vysya", "State Bank of Bikaner and Jaipur",
  "State Bank of India", "State Bank of Mysore", "South Indian Bank",
  "Union Bank of India", "United Bank Of India", "Vijaya Bank", "Yes Bank",
  "CityUnion", "Canara Bank", "State Bank of Patiala", "Deutsche Bank",
  "Kotak Bank", "Dhanalaxmi Bank", "ING Vysya Bank", "Syndicate Bank",
  "UCO Bank", "Allahabad Bank", "Janata Sahakari Bank", "Lakshmi Vilas Bank Retail",
  "North Kanara GSB", "Punjab and Sind Bank", "Ratnakar Bank",
  "Royal Bank of Scotland", "DENA Bank", "Punjab National Bank", "Standard Chartered Bank",
];

function BankSelectPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const mode = location.state?.mode || "netbanking";
  const booking = location.state?.booking || null;
  const summary = location.state?.summary || null;

  const totalAmount = summary?.toPay || 0;

  const isWalletMode = mode === "wallets";
  const pageTitle = isWalletMode ? "Select a wallet" : "Select a bank";

  const handleOptionClick = (selectedOption) => {
    navigate("/payment-options", {
      state: {
        booking,
        summary,
        selectedMethod: selectedOption,
        selectedCategory: mode,
      },
    });
  };

  const handleKeyDown = (e, selectedOption) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOptionClick(selectedOption);
    }
  };

  return (
    <div className="bank-select-page">
      <div className="bank-select-shell">
        <div className="payment-options-header">
          <button className="back-arrow-btn" onClick={() => navigate(-1)} type="button">
            ←
          </button>
          <div>
            <h1>{pageTitle}</h1>
            <p>1 item • Total: ₹{totalAmount}</p>
          </div>
        </div>

        {isWalletMode ? (
          <div className="bank-section">
            <h2>Available Wallets</h2>
            <div className="bank-list-card">
              {walletOptions.map((wallet) => (
                <div
                  key={wallet}
                  className="bank-row"
                  onClick={() => handleOptionClick(wallet)}
                  onKeyDown={(e) => handleKeyDown(e, wallet)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="bank-left">
                    <div className="small-logo">₹</div>
                    <h4>{wallet}</h4>
                  </div>
                  <div className="bank-right">›</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="bank-section">
              <h2>Popular Banks</h2>
              <div className="bank-list-card">
                {popularBanks.map((bank) => (
                  <div
                    key={bank}
                    className="bank-row"
                    onClick={() => handleOptionClick(bank)}
                    onKeyDown={(e) => handleKeyDown(e, bank)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="bank-left">
                      <div className="small-logo">{bank.charAt(0)}</div>
                      <h4>{bank}</h4>
                    </div>
                    <div className="bank-right">›</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bank-section">
              <h2>All Banks</h2>
              <div className="bank-list-card">
                {allBanks.map((bank) => (
                  <div
                    key={bank}
                    className="bank-row"
                    onClick={() => handleOptionClick(bank)}
                    onKeyDown={(e) => handleKeyDown(e, bank)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="bank-left">
                      <h4>{bank}</h4>
                    </div>
                    <div className="bank-right">›</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default BankSelectPage;