import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import Login from "./Login";
import Signup from "./Signup";
import HomePage from "./HomePage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ProfilePage from "./pages/ProfilePage";
import Dashboard from "./pages/Dashboard";
import MyBookings from "./pages/MyBookings";
import HistoryPage from "./pages/HistoryPage";
import PaymentPage from "./pages/PaymentPage";
import PaymentOptionsPage from "./pages/PaymentOptionsPage";
import BookingDetails from "./pages/BookingDetails";
import AddCardPage from "./pages/AddCardPage";
import CredPayPage from "./pages/CredPayPage";
import BankSelectPage from "./pages/BankSelectPage";
import "./App.css";

function ProtectedRoute({ children }) {
  let loggedInUser = null;

  try {
    loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  } catch (error) {
    loggedInUser = null;
  }

  if (!loggedInUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <HistoryPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payment"
        element={
          <ProtectedRoute>
            <PaymentPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payment-options"
        element={
          <ProtectedRoute>
            <PaymentOptionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/booking-details"
        element={
          <ProtectedRoute>
            <BookingDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-card"
        element={
          <ProtectedRoute>
            <AddCardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cred-pay"
        element={
          <ProtectedRoute>
            <CredPayPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/select-bank"
        element={
          <ProtectedRoute>
            <BankSelectPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;