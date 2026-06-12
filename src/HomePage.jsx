import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "./HomePage.css";
import { API_BASE_URL } from "./config";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const API_URL = `${API_BASE_URL}/api/opencharge/stations`;

const userLocationIcon = new L.DivIcon({
  className: "user-location-marker",
  html: `
    <div class="user-location-dot-wrap">
      <div class="user-location-ping"></div>
      <div class="user-location-dot"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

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

    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const paddedHour = String(displayHour).padStart(2, '0');

    return `${paddedHour}:${min} ${ampm}`;
  };

  return `${formatPart(parts[0])} - ${formatPart(parts[1])}`;
};

function FlyToLocation({ userLocation, zoomLevel = 16 }) {
  const map = useMap();

  useEffect(() => {
    if (userLocation?.lat && userLocation?.lng) {
      map.flyTo([userLocation.lat, userLocation.lng], zoomLevel, {
        animate: true,
        duration: 1.5,
      });
    }
  }, [userLocation, map, zoomLevel]);

  return null;
}

function LocateButton({ onLocate, isLocating }) {
  return (
    <button
      type="button"
      className="gps-floating-btn"
      onClick={onLocate}
      disabled={isLocating}
      title="Use current location"
      aria-label="Use current location"
      style={{
        position: "absolute",
        bottom: "20px",
        right: "20px",
        width: "42px",
        height: "42px",
        borderRadius: "50%",
        border: "none",
        background: "#0066ff",
        color: "#fff",
        fontSize: "18px",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(0,102,255,0.4)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      {isLocating ? (
        <span className="gps-spinner"></span>
      ) : (
        "🎯"
      )}
    </button>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [stations, setStations] = useState([]);
  const [allStations, setAllStations] = useState([]);
  const [search, setSearch] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isLoadingStations, setIsLoadingStations] = useState(false);
  const [selectedCharger, setSelectedCharger] = useState({});
  const [selectedSlot, setSelectedSlot] = useState({});
  const [hasSearched, setHasSearched] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const [notifications, setNotifications] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("notifications")) || [];
  } catch {
    return [];
  }
});

  const unreadCount = notifications.filter(n => n.unread).length;
  const defaultCenter = useMemo(() => [20.5937, 78.9629], []);
  const cachedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("loggedInUser")) || { fullName: "User Account", username: "user17" };
    } catch {
      return { fullName: "User Account", username: "user17" };
    }
  }, []);
  
  const addNotification = (type, text) => {
  const newNotification = {
    id: Date.now(),
    type,
    text,
    unread: true,
    time: new Date().toLocaleString(),
  };

  const existing =
    JSON.parse(localStorage.getItem("notifications")) || [];

  const updated = [newNotification, ...existing];

  localStorage.setItem(
    "notifications",
    JSON.stringify(updated)
  );

  setNotifications(updated);
};

  useEffect(() => {
  fetchAllIndiaStations();

  const saved =
    JSON.parse(localStorage.getItem("notifications")) || [];

  setNotifications(saved);
}, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAllIndiaStations = async () => {
    try {
      setIsLoadingStations(true);
      setLocationError("");
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const parsed = Array.isArray(data) ? data : [];
      setAllStations(parsed);
    } catch (error) {
      console.error("Failed to load stations:", error);
      setLocationError("Unable to load charging stations.");
    } finally {
      setIsLoadingStations(false);
    }
  };

  const fetchNearbyStations = async (lat, lng) => {
    try {
      setIsLoadingStations(true);
      setLocationError("");
      const response = await fetch(`${API_URL}?latitude=${lat}&longitude=${lng}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const parsed = Array.isArray(data) ? data : [];
      setStations(parsed);
      setAllStations(parsed);
      setHasSearched(true);
      addNotification("GPS","🎯 Current location detected successfully.");
    } catch (error) {
      console.error("Error fetching nearby stations:", error);
      setLocationError("Failed to fetch nearby stations.");
      setStations([]);
    } finally {
      setIsLoadingStations(false);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation({ lat, lng });
        setSearch("");
        await fetchNearbyStations(lat, lng);
        setIsLocating(false);
      },
      (error) => {
        console.error("Location error:", error);
        setLocationError("Unable to get your current location.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleSearch = () => {
    const query = search.trim().toLowerCase();
    if (!query) {
      setStations([]);
      setHasSearched(false);
      return;
    }
    const filtered = allStations.filter((station) => {
      const info = station?.AddressInfo || {};
      const searchable = [
        info.Title, info.Town, info.StateOrProvince,
        info.AddressLine1, info.AddressLine2, info.Postcode
      ].filter(Boolean).join(" ").toLowerCase();
      return searchable.includes(query);
    });
    setStations(filtered);
    setHasSearched(true);

    const cityCapitalized = query.charAt(0).toUpperCase() + query.slice(1);
    addNotification(
  "SEARCH",
  `🔍 Showing charging stations in ${cityCapitalized}`
);
  };

  const handleLogout = () => {
  addNotification(
    "LOGOUT",
    "🚪 Logged out successfully"
  );

  localStorage.removeItem("userToken");
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("user");
  localStorage.removeItem("currentUser");

  navigate("/");
};

  const getDisplayCity = (station) => {
    const info = station?.AddressInfo || {};
    return info.Town || info.StateOrProvince || info.AddressLine2 || info.AddressLine1 || "N/A";
  };

  const getDisplayAddress = (station) => {
    const info = station?.AddressInfo || {};
    return info.AddressLine1 || info.AddressLine2 || info.Title || "Address not available";
  };

  const getStationId = (station, index) => {
    return station?.ID || station?.UUID || `${station?.AddressInfo?.Title || "station"}-${index}`;
  };

  const getSeedFromStation = (station, index) => {
    const base = String(station?.ID || "") + String(station?.UUID || "") + String(station?.AddressInfo?.Title || "") + String(index || 0);
    let hash = 0;
    for (let i = 0; i < base.length; i++) {
      hash = (hash * 31 + base.charCodeAt(i)) % 1000000;
    }
    return hash;
  };

  const getSlotAvailabilityForStation = (station, index) => {
    const seed = getSeedFromStation(station, index);
    const baseSlots = [
      "09:00 - 10:00", 
      "10:00 - 11:00", 
      "11:00 - 12:00", 
      "12:00 - 13:00", 
      "14:00 - 15:00", 
      "15:00 - 16:00", 
      "16:00 - 17:00", 
      "17:00 - 18:00"
    ];
    
    return baseSlots.map((slot, slotIndex) => {
      const formattedSlot = formatTimeSlot(slot); 
      const value = (seed + slotIndex * 17) % 10;
      let status = "AVAILABLE";
      
      if (value <= 2) status = "FULLY_BOOKED";
      else if (value <= 4) status = "LIMITED";
      
      return {
        value: formattedSlot,
        label: status === "FULLY_BOOKED" ? `${formattedSlot} (Fully Booked)` : status === "LIMITED" ? `${formattedSlot} (Limited)` : `${formattedSlot} (Available)`,
        status,
      };
    });
  };

  const getStationOverallAvailability = (slotList) => {
    const availableCount = slotList.filter((slot) => slot.status !== "FULLY_BOOKED").length;
    if (availableCount === 0) return "FULLY_BOOKED";
    if (availableCount <= 2) return "LIMITED";
    return "AVAILABLE";
  };

  const getChargerOptions = () => [
    { value: "ac-fast", label: "AC Fast Charger" },
    { value: "dc-fast", label: "DC Fast Charger" },
    { value: "ccs", label: "CCS Charger" },
    { value: "type-2", label: "Type 2 Charger" },
  ];

  const handleChargerChange = (stationId, value) => {
    setSelectedCharger((prev) => ({ ...prev, [stationId]: value }));
  };

  const handleSlotChange = (stationId, value) => {
    setSelectedSlot((prev) => ({ ...prev, [stationId]: value }));
  };

  const getSavedProfile = () => {
    try {
      const userProfile = JSON.parse(localStorage.getItem("userProfile"));
      const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser")) || JSON.parse(localStorage.getItem("user"));
      return {
        fullName: userProfile?.fullName || loggedInUser?.fullName || "",
        username: userProfile?.username || loggedInUser?.username || "",
        email: userProfile?.email || loggedInUser?.email || "",
        phoneNumber: userProfile?.phoneNumber || loggedInUser?.phoneNumber || "",
        carModel: userProfile?.carModel || loggedInUser?.carModel || loggedInUser?.vehicleModel || "",
        registrationNumber: userProfile?.registrationNumber || userProfile?.vehicleRegistrationNumber || loggedInUser?.vehicleRegistrationNumber || loggedInUser?.vehicleNumber || "",
        chargerType: userProfile?.chargerType || userProfile?.preferredChargerType || loggedInUser?.preferredChargerType || "",
      };
    } catch {
      return null;
    }
  };

  const isLocalProfileComplete = (profile) => {
    if (!profile) return false;
    return Boolean(profile.fullName && profile.username && profile.email && profile.phoneNumber && profile.carModel && profile.registrationNumber && profile.chargerType);
  };

  const handleReserveNow = async (station, index) => {
    const stationId = getStationId(station, index);
    const charger = selectedCharger[stationId];
    const slot = selectedSlot[stationId];

    if (!charger) { alert("Please select charger type first."); return; }
    if (!slot) { alert("Please select slot first."); return; }

    const slotOptionsForStation = getSlotAvailabilityForStation(station, index);
    const selectedSlotData = slotOptionsForStation.find((item) => item.value === slot);

    if (selectedSlotData?.status === "FULLY_BOOKED") {
      alert("This slot is fully booked. Please select another slot.");
      return;
    }

    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser")) || JSON.parse(localStorage.getItem("user"));
    if (!loggedInUser || !loggedInUser.id) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    const profile = getSavedProfile();
    let isProfileComplete = false;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${loggedInUser.id}/profile-status`);
      if (response.ok) {
        const data = await response.json();
        isProfileComplete = Boolean(data);
      } else {
        isProfileComplete = isLocalProfileComplete(profile);
      }
    } catch (error) {
      console.error("Profile status fallback used:", error);
      isProfileComplete = isLocalProfileComplete(profile);
    }

    if (!isProfileComplete) {
      alert("Profile incomplete. Please complete your profile first.");
      navigate("/profile");
      return;
    }

    const chargerOptions = getChargerOptions();
    const selectedChargerLabel = chargerOptions.find((item) => item.value === charger)?.label || charger;

    const bookingData = {
      stationName: station?.AddressInfo?.Title || "Charging Station",
      city: getDisplayCity(station),
      address: getDisplayAddress(station),
      chargerType: selectedChargerLabel,
      chargerPower: station?.Connections?.[0]?.PowerKW ? `${station.Connections[0].PowerKW} kW` : selectedChargerLabel,
      slot, 
      fullName: profile?.fullName || loggedInUser?.fullName || "-",
      userName: profile?.username || loggedInUser?.username || "-",
      vehicleModel: profile?.carModel || loggedInUser?.carModel || "-",
      registrationNumber: profile?.registrationNumber || "-",
      bookingDate: new Date().toLocaleDateString(),
      bookingTime: new Date().toLocaleTimeString(),
      status: "Upcoming",
      paymentStatus: "Pending",
      amount: 120,
      paymentMethod: "Pay at station",
      receiptNo: `AEVC-${Date.now()}`,
    };

    addNotification(
      "BOOKING",
      `⚡ Booking confirmed at ${bookingData.stationName}`
    );

    navigate("/booking-details", { state: { booking: bookingData } });
  };

   const markAllAsRead = () => {
    const updated = notifications.map((n) => ({
      ...n,
      unread: false,
    }));

    setNotifications(updated);

    localStorage.setItem(
      "notifications",
      JSON.stringify(updated)
    );
  };

  return (
    <div style={{ backgroundColor: "#040914", color: "#fff", fontFamily: "'Inter', sans-serif", minHeight: "100vh", overflowX: "hidden" }}>
      
      <style>{`
      .nav-link { color: #94a3b8; background: none; border: none; font-size: 15px; cursor: pointer; transition: color 0.3s; padding: 8px 4px; font-weight: 500; position: relative; }
        .nav-link:hover, .nav-link.active { color: #00d2ff; }
        .nav-link.active::after { content: ''; position: absolute; bottom: -2px; left: 4px; width: calc(100% - 8px); height: 2px; background: #00d2ff; }
        
        .premium-search-box { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 30px; display: flex; align-items: center; padding: 6px 6px 6px 20px; transition: border-color 0.3s; margin-top: 15px; }
        .premium-search-box:focus-within { border-color: #0088ff; box-shadow: 0 0 12px rgba(0, 136, 255, 0.2); }
        .premium-search-input { background: none; border: none; color: #fff; font-size: 14px; width: 100%; outline: none; }
        .premium-search-btn { background: #0066ff; color: #fff; border: none; padding: 12px 28px; border-radius: 24px; font-weight: 600; cursor: pointer; font-size: 14px; transition: 0.2s; }
        .premium-search-btn:hover { background: #0055dd; }

        .glass-panel-box { background: rgba(6, 11, 25, 0.6); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 24px; }
        .dropdown-overlay-card { background: #0b1329; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 1100; animation: widgetFadeIn 0.2s ease-out; }
        
        .dropdown-item-btn { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 16px; background: none; border: none; color: #94a3b8; text-align: left; cursor: pointer; transition: all 0.2s; font-size: 14px; border-radius: 8px; }
        .dropdown-item-btn:hover { background: rgba(255, 255, 255, 0.04); color: #fff; }
        .dropdown-item-btn.signout { color: #ef4444; }
        .dropdown-item-btn.signout:hover { background: rgba(239, 68, 68, 0.08); color: #f87171; }

        .modern-station-card { background: rgba(11, 19, 41, 0.5); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.3s, border-color 0.3s; }
        .modern-station-card:hover { transform: translateY(-4px); border-color: rgba(0,210,255,0.2); background: rgba(11, 19, 41, 0.8); }
        
        .select-wrapper-box { 
          background: #0b1329 !important;
          border: 1px solid rgba(255, 255, 255, 0.15) !important; 
          border-radius: 10px !important; 
          padding: 12px 16px !important; 
          width: 100% !important; 
          color: #ffffff !important; 
          outline: none !important; 
          font-size: 14px !important; 
          margin-top: 8px !important; 
          cursor: pointer !important;
          appearance: none !important;
          -webkit-appearance: none !important;
          -moz-appearance: none !important;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2300d2ff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") !important;
          background-repeat: no-repeat !important;
          background-position: right 16px center !important;
          background-size: 14px !important;
        } 

        .select-wrapper-box option {
          background-color: #0b1329 !important; 
          color: #ffffff !important;
        }

        .booking-submit-btn { background: linear-gradient(90deg, #0099ff, #00d2ff); color: #fff; border: none; width: 100%; padding: 12px; font-weight: 600; border-radius: 10px; cursor: pointer; font-size: 14px; transition: opacity 0.2s; margin-top: 15px; }
        .booking-submit-btn:hover { opacity: 0.9; }

        @keyframes widgetFadeIn { 
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 6%", borderBottom: "1px solid rgba(255,255,255,0.03)", position: "relative", zIndex: 90 }}>
        
        <div onClick={() => navigate("/home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", fontSize: "20px", fontWeight: "800" }}>
          <span style={{ color: "#00d2ff" }}>⚡</span> ARYAVARTA <span style={{ color: "#00d2ff" }}>EV</span> CONNECT
        </div>
        
        <div style={{ display: "flex", gap: "35px" }}>
          <button className="nav-link active" onClick={() => navigate("/home")}>Home</button>
          <button className="nav-link" onClick={() => navigate("/about")}>About</button>
          <button className="nav-link" onClick={() => navigate("/contact")}>Contact Us</button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          <div ref={notifRef} style={{ position: "relative" }}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
              style={{ background: "none", border: "none", color: showNotifications ? "#00d2ff" : "#fff", fontSize: "22px", cursor: "pointer", display: "flex", alignItems: "center" }}
            >
              🔔
              {unreadCount > 0 && (
                <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "#ef4444", color: "#fff", fontSize: "10px", fontWeight: "700", borderRadius: "50%", padding: "2px 6px", border: "2px solid #040914" }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="dropdown-overlay-card" style={{ position: "absolute", top: "40px", right: "-80px", width: "320px", padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "8px" }}>
                  <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "600" }}>Live Logs Updates</h4>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} style={{ background: "none", border: "none", color: "#00d2ff", fontSize: "12px", cursor: "pointer" }}>Mark read</button>
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "260px", overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <p style={{ margin: 0, fontSize: "12px", color: "#64748b", textAlign: "center", padding: "10px" }}>No recent updates.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} style={{ padding: "10px 12px", borderRadius: "8px", background: n.unread ? "rgba(0,210,255,0.04)" : "transparent", borderLeft: n.unread ? "3px solid #00d2ff" : "3px solid transparent" }}>
                        <p style={{ margin: 0, fontSize: "13px", color: n.unread ? "#fff" : "#94a3b8", lineHeight: "1.4" }}>{n.text}</p>
                        <span style={{ fontSize: "11px", color: "#64748b", marginTop: "4px", display: "block" }}>{n.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div ref={profileRef} style={{ position: "relative" }}>
            <button 
              onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center" }}
            >
              <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(135deg, #0099ff, #00d2ff)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", color: "#fff", border: showProfileMenu ? "2px solid #00d2ff" : "2px solid transparent", transition: "0.2s" }}>
                👤
              </div>
            </button>

            {showProfileMenu && (
              <div className="dropdown-overlay-card" style={{ position: "absolute", top: "45px", right: 0, width: "260px", padding: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: "6px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", backgroundColor: "rgba(0,162,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                    👤
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "#fff" }}>{cachedUser.fullName || "User Account"}</h4>
                    <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>@{cachedUser.username || "user"}</p>
                  </div>
                </div>

                <button className="dropdown-item-btn" onClick={() => { navigate("/dashboard"); setShowProfileMenu(false); }}>
                  <span>🏠</span> Dashboard
                </button>
                <button className="dropdown-item-btn" onClick={() => { navigate("/my-bookings"); setShowProfileMenu(false); }}>
                  <span>📅</span> My Bookings
                </button>
                
                <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "6px 0" }} />
                
                <button className="dropdown-item-btn signout" onClick={handleLogout}>
                  <span>🚪</span> Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </nav>
      <div style={{ display: "flex", gap: "5%", padding: "40px 6% 60px 6%", alignItems: "center" }}>
        
        <div style={{ width: "42%", display: "flex", flexDirection: "column", gap: "22px" }}>
          <p style={{ color: "#00a2ff", fontWeight: "700", letterSpacing: "2px", fontSize: "13px", margin: 0 }}>
            POWERING THE FUTURE
          </p>
          <h1 style={{ fontSize: "52px", fontWeight: "800", lineHeight: "1.1", margin: 0 }}>
            Find Your Next <br />
            <span style={{ color: "#00d2ff" }}>Charge</span>
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "15px", lineHeight: "1.6", margin: 0 }}>
            Search EV charging stations across India seamlessly and lock your preferred timings.
          </p>

          <div className="premium-search-box">
            <span style={{ color: "#94a3b8", marginRight: "12px", fontSize: "16px" }}>🔍</span>
            <input 
              type="text" 
              placeholder="Search city (Mumbai, Delhi, Pune...)" 
              className="premium-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button className="premium-search-btn" onClick={handleSearch}>
              Search
            </button>
          </div>

          {locationError && <p style={{ color: "#ef4444", fontSize: "13px", margin: 0 }}>{locationError}</p>}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px", marginTop: "10px" }}>
            {[
              { icon: "⚡", title: "Fast Charging", desc: "Power up in minutes" },
              { icon: "📍", title: "Wide Network", desc: "Stations everywhere" },
              { icon: "🛡️", title: "Safe & Reliable", desc: "Secure. Always." },
              { icon: "🍃", title: "Eco Friendly", desc: "Greener tomorrow" }
            ].map((badge, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                  {badge.icon}
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: "600" }}>{badge.title}</h4>
                  <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ width: "53%" }}>
          <div className="glass-panel-box" style={{ height: "480px", overflow: "hidden", position: "relative", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
            
            <MapContainer
              center={defaultCenter}
              zoom={5}
              scrollWheelZoom={true}
              className="leaflet-map"
              style={{ width: "100%", height: "100%" }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />

              <FlyToLocation userLocation={userLocation} zoomLevel={16} />

              <MarkerClusterGroup chunkedLoading>
                {stations.map((station, index) => {
                  const lat = station?.AddressInfo?.Latitude;
                  const lng = station?.AddressInfo?.Longitude;
                  if (!lat || !lng) return null;

                  return (
                    <Marker key={getStationId(station, index)} position={[lat, lng]}>
                      <Popup>
                        <div style={{ color: "#000", fontSize: "13px" }}>
                          <strong>{station?.AddressInfo?.Title || "Charging Station"}</strong>
                          <br />
                          {getDisplayAddress(station)}
                          <br />
                          {getDisplayCity(station)}
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MarkerClusterGroup>

              {userLocation && (
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
                  <Popup><span style={{ color: "#000" }}>You are here</span></Popup>
                </Marker>
              )}
            </MapContainer>

            <LocateButton onLocate={getCurrentLocation} isLocating={isLocating} />
          </div>
        </div>

      </div>

      <section style={{ padding: "40px 6% 80px 6%" }}>
        {!hasSearched ? (
          <div style={{ textAlign: "center", padding: "40px", background: "rgba(255,255,255,0.01)", borderRadius: "16px", border: "1px dashed rgba(255,255,255,0.05)" }}>
            <p style={{ color: "#64748b", fontSize: "15px", margin: 0 }}>
              Please type a city name above or click the 🎯 GPS icon to find real-time charging slots availability.
            </p>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: "28px", fontWeight: "800", marginBottom: "30px", textAlign: "left" }}>
              Available Charging Stations ({stations.length})
            </h2>

            {isLoadingStations ? (
              <p style={{ color: "#94a3b8", fontSize: "15px", textAlign: "center", padding: "40px" }}>Loading terminals data...</p>
            ) : stations.length === 0 ? (
              <p style={{ color: "#94a3b8", fontSize: "15px", textAlign: "center", padding: "40px" }}>No terminals mapped inside this bounds entry. Try searching another territory.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "25px" }}>
                {stations.map((station, index) => {
                  const stationId = getStationId(station, index);
                  const chargerOptions = getChargerOptions();
                  const slotOptions = getSlotAvailabilityForStation(station, index);
                  const overallAvailability = getStationOverallAvailability(slotOptions);

                  return (
                    <div className="modern-station-card" key={stationId}>
                      <h3 style={{ margin: "0 0 12px 0", fontSize: "18px", fontWeight: "700", color: "#fff" }}>
                        {station?.AddressInfo?.Title || "Charging Terminal"}
                      </h3>

                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: "#94a3b8" }}>
                        <p style={{ margin: 0 }}><strong>📍 City:</strong> {getDisplayCity(station)}</p>
                        <p style={{ margin: 0 }}><strong>🗺️ Address:</strong> {getDisplayAddress(station)}</p>
                        <p style={{ margin: 0 }}>
                          <strong>Status:</strong>{" "}
                          <span style={{ color: overallAvailability === "FULLY_BOOKED" ? "#ef4444" : overallAvailability === "LIMITED" ? "#f59e0b" : "#10b981" }}>
                            {overallAvailability === "FULLY_BOOKED" ? "Fully Booked" : overallAvailability === "LIMITED" ? "Limited Spots" : "Spots Available"}
                          </span>
                        </p>
                      </div>

                      <div style={{ marginTop: "15px" }}>
                        <label style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Select Charger Type</label>
                        <select
                          className="select-wrapper-box"
                          value={selectedCharger[stationId] || ""}
                          onChange={(e) => handleChargerChange(stationId, e.target.value)}
                        >
                          <option value="">Choose parameter</option>
                          {chargerOptions.map((charger) => (
                            <option key={charger.value} value={charger.value}>{charger.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ marginTop: "12px" }}>
                        <label style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Select Timing Slot</label>
                        <select
                          className="select-wrapper-box"
                          value={selectedSlot[stationId] || ""}
                          onChange={(e) => handleSlotChange(stationId, e.target.value)}
                        >
                          <option value="">Choose interval</option>
                          {slotOptions.map((slot) => (
                            <option key={slot.value} value={slot.value} disabled={slot.status === "FULLY_BOOKED"}>
                              {slot.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        className="booking-submit-btn"
                        onClick={() => handleReserveNow(station, index)}
                      >
                        Reserve Now
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

    </div>
  );
}

export default HomePage;