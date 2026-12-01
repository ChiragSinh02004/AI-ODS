import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const [step, setStep] = useState(1); // 1: Form, 2: OTP
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "" });
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/users/register/", formData);
      console.log("Registration successful:", res.data);
      setStep(2); // Move to OTP step
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/users/verify-otp/", { email: formData.email, otp });
      console.log("OTP verified:", res.data);
      
      // Auto-login after successful OTP verification
      const loginRes = await api.post("/users/login/", {
        email: formData.email,
        password: formData.password,
      });
      
      localStorage.setItem("access_token", loginRes.data.access);
      localStorage.setItem("refresh_token", loginRes.data.refresh);
      
      navigate("/dashboard");
    } catch (err) {
      console.error("OTP verification error:", err);
      setError(err.response?.data?.detail || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass rounded-2xl p-8 w-full max-w-md border border-cobalt/30">
        <h2 className="font-display text-3xl font-bold text-center mb-2 text-ghost">
          {step === 1 ? "CREATE ACCOUNT" : "VERIFY OTP"}
        </h2>
        <p className="font-mono text-xs text-center text-smoke mb-6">
          {step === 1 ? "Join the AI-ODS network" : "Check your terminal for the 6-digit code"}
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-3 py-2 rounded font-mono text-xs mb-4 text-center">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="font-mono text-xs text-smoke block mb-1">FULL NAME</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm text-ghost focus:border-acid outline-none transition"
              />
            </div>
            <div>
              <label className="font-mono text-xs text-smoke block mb-1">EMAIL</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm text-ghost focus:border-acid outline-none transition"
              />
            </div>
            <div>
              <label className="font-mono text-xs text-smoke block mb-1">PHONE</label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm text-ghost focus:border-acid outline-none transition"
              />
            </div>
            <div>
              <label className="font-mono text-xs text-smoke block mb-1">PASSWORD</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm text-ghost focus:border-acid outline-none transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold tracking-wider hover:shadow-[0_0_20px_#D4FF24] transition disabled:opacity-50"
            >
              {loading ? "PROCESSING..." : "REGISTER"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="font-mono text-xs text-smoke block mb-1">ENTER 6-DIGIT OTP</label>
              <input
                type="text"
                name="otp"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm text-ghost text-center tracking-[0.5em] focus:border-acid outline-none transition"
                placeholder="000000"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold tracking-wider hover:shadow-[0_0_20px_#D4FF24] transition disabled:opacity-50"
            >
              {loading ? "VERIFYING..." : "VERIFY & LOGIN"}
            </button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full py-2 rounded-lg border border-cobalt/40 text-smoke font-mono text-xs hover:text-ghost transition"
            >
              ← BACK TO FORM
            </button>
          </form>
        )}

        <div className="mt-6 text-center font-mono text-xs text-smoke">
          Already have an account?{" "}
          <Link to="/login" className="text-acid hover:underline">
            LOGIN HERE
          </Link>
        </div>
      </div>
    </div>
  );
}