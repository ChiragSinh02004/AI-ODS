
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // ✅ Added Navigate here



// Layouts & Protectors
import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AdminRoute from "./components/layout/AdminRoute";

// Regular User Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Guide from "./pages/Guide";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Profile from "./pages/Profile";
//import AdminLogin from "./pages/admin/AdminLogin"; 

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            {/* ========================================== */}
            {/* PUBLIC ROUTES */}
            {/* ========================================== */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/guide" element={<Guide />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
 {/*             <Route path="/admin/login" element={<AdminLogin />} /> */}
            <Route path="/admin/login" element={<Navigate to="/login?mode=admin" replace />} />

            {/* ========================================== */}
            {/* PROTECTED USER ROUTES */}
            {/* ========================================== */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* ========================================== */}
            {/* PROTECTED ADMIN ROUTES */}
            {/* ========================================== */}
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
            
            {/* Catch-all for undefined routes */}
            <Route 
              path="*" 
              element={
                <div className="min-h-screen flex items-center justify-center font-mono text-acid">
                  ⟩ 404: SECTOR NOT FOUND
                </div>
              } 
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}