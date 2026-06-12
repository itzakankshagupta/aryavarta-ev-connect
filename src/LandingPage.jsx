import { useNavigate } from "react-router-dom";
import heroImage from "./assets/ev-hero.jpg"; // Path check kar lena bhai ek baar

function LandingPage() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    const isLoggedIn = localStorage.getItem("userToken");
    if (isLoggedIn) {
      navigate("/home");
    } else {
      navigate("/login");
    }
  };

  return (
    <div style={{ backgroundColor: "#040914", color: "#fff", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      
      <style>{`
        .nav-link { color: #94a3b8; background: none; border: none; font-size: 15px; cursor: pointer; transition: color 0.3s; padding: 8px 4px; font-weight: 500; }
        .nav-link:hover { color: #fff; }
        
        .btn-glow-primary { background: linear-gradient(90deg, #0099ff, #00d2ff); color: #fff; border: none; font-weight: 600; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 4px 15px rgba(0, 153, 255, 0.3); }
        .btn-glow-primary:hover { transform: translateY(-2px); box-shadow: 0 0 20px rgba(0, 210, 255, 0.6); }
        
        .btn-outline { background: transparent; color: #fff; border: 1px solid rgba(255,255,255,0.15); font-weight: 600; cursor: pointer; transition: all 0.3s; }
        .btn-outline:hover { border-color: #00d2ff; background: rgba(0, 210, 255, 0.05); }
        
        .glass-panel { background: rgba(6, 11, 25, 0.6); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 20px; }
      `}</style>

      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        
        {/* TOP NAVBAR */}
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "25px 8%", backgroundColor: "#040914" }}>
          <div onClick={() => navigate("/")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "20px", fontWeight: "800" }}>
            <span style={{ color: "#00d2ff" }}>⚡</span> ARYAVARTA <span style={{ color: "#00d2ff" }}>EV</span> CONNECT
          </div>
          <div style={{ display: "flex", gap: "35px" }}>
            <button className="nav-link" onClick={() => navigate("/home")}>Home</button>
            <button className="nav-link" onClick={() => navigate("/about")}>About</button>
            <button className="nav-link" onClick={() => navigate("/contact")}>Contact Us</button>
          </div>
          <div style={{ display: "flex", gap: "15px" }}>
            <button className="btn-outline" onClick={() => navigate("/login")} style={{ padding: "10px 28px", borderRadius: "20px", fontSize: "14px" }}>Login</button>
            <button className="btn-glow-primary" onClick={() => navigate("/signup")} style={{ padding: "10px 28px", borderRadius: "20px", fontSize: "14px" }}>Sign Up</button>
          </div>
        </nav>

        <div style={{ display: "flex", flex: 1, minHeight: "calc(100vh - 90px)" }}>
          <div style={{ 
            width: "40%", 
            backgroundColor: "#040914", 
            padding: "40px 0px 40px 8%", 
            display: "flex", 
            flexDirection: "column", 
            justifyContent: "center",
            zIndex: 2
          }}>
            <p style={{ color: "#00a2ff", fontWeight: "700", letterSpacing: "2px", fontSize: "13px", margin: "0 0 15px 0" }}>
              POWERING THE FUTURE
            </p>
            <h1 style={{ fontSize: "54px", fontWeight: "800", lineHeight: "1.1", margin: "0 0 20px 0" }}>
              Welcome to <br />
              <span style={{ color: "#00d2ff" }}>Aryavarta EV Connect</span>
            </h1>
            <p style={{ color: "#94a3b8", fontSize: "16px", margin: "0 0 35px 0", lineHeight: "1.6" }}>
              Smarter charging. Faster journeys. Better experiences.
            </p>

            <div>
              <button onClick={handleGetStarted} className="btn-glow-primary" style={{ padding: "14px 35px", borderRadius: "25px", fontSize: "15px", display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "50px" }}>
                ⚡ Get Started →
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "row", gap: "35px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ color: "#fff", fontSize: "18px" }}>⚡</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: "600", color: "#fff" }}>Fast Charging</h4>
                  <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>Power up in minutes</p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ color: "#fff", fontSize: "18px" }}>📍</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: "600", color: "#fff" }}>Wide Network</h4>
                  <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>Stations everywhere</p>
                </div>
              </div>

             
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ color: "#fff", fontSize: "18px" }}>🛡️</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: "600", color: "#fff" }}>Safe & Reliable</h4>
                  <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>Secure. Always.</p>
                </div>
              </div>

            </div>
          </div>

          <div style={{ width: "60%", position: "relative", overflow: "hidden" }}>
            <img 
              src={heroImage} 
              alt="EV Charger and Car" 
              style={{ 
                width: "100%", 
                height: "100%", 
                objectFit: "cover", 
                objectPosition: "50% center" 
              }} 
            />
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "25%",
              height: "100%",
              background: "linear-gradient(90deg, #040914 0%, transparent 100%)"
            }} />
          </div>

        </div>
      </div>

      <section style={{ padding: "0 8%", marginTop: "-40px", position: "relative", zIndex: 10 }}>
        <div className="glass-panel" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", padding: "35px 20px", textAlign: "center" }}>
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
              <span style={{ color: "#00a2ff", fontSize: "22px" }}>🚗</span> 500+
            </div>
            <p style={{ margin: "6px 0 0 0", color: "#94a3b8", fontSize: "13px" }}>Charging Stations</p>
          </div>
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
              <span style={{ color: "#00a2ff", fontSize: "22px" }}>👥</span> 25K+
            </div>
            <p style={{ margin: "6px 0 0 0", color: "#94a3b8", fontSize: "13px" }}>Happy Users</p>
          </div>
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
              <span style={{ color: "#00a2ff", fontSize: "22px" }}>⚡</span> 1M+
            </div>
            <p style={{ margin: "6px 0 0 0", color: "#94a3b8", fontSize: "13px" }}>Charges Completed</p>
          </div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
              <span style={{ color: "#00a2ff", fontSize: "22px" }}>🍃</span> 2.5K+
            </div>
            <p style={{ margin: "6px 0 0 0", color: "#94a3b8", fontSize: "13px" }}>Tons CO₂ Saved</p>
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 8% 100px 8%", textAlign: "center" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "50px" }}>
          Why Choose Aryavarta <span style={{ color: "#00d2ff" }}>EV Connect?</span>
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "25px" }}>
          {[
            { icon: "⚡", title: "Ultra-Fast Charging", desc: "Experience blazing fast charging at your convenience." },
            { icon: "📍", title: "Extensive Network", desc: "Access a growing network across cities and highways." },
            { icon: "📱", title: "Smart App", desc: "Find stations, check availability, and pay seamlessly." },
            { icon: "🛡️", title: "Safe & Secure", desc: "Advanced security and reliable infrastructure." }
          ].map((feature, i) => (
            <div key={i} className="glass-panel" style={{ padding: "35px 25px", textAlign: "left" }}>
              <div style={{ width: "45px", height: "45px", borderRadius: "50%", background: "rgba(0,162,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px", border: "1px solid rgba(0,162,255,0.25)", color: "#00d2ff", fontSize: "20px" }}>
                {feature.icon}
              </div>
              <h3 style={{ fontSize: "17px", fontWeight: "700", margin: "0 0 10px 0" }}>{feature.title}</h3>
              <p style={{ fontSize: "13px", color: "#94a3b8", lineHeight: "1.6", margin: 0 }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

export default LandingPage;