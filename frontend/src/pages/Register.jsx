import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiUser, FiMail, FiLock, FiPhone, FiKey, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import PasswordStrength from "../components/ui/PasswordStrength";

export default function Register() {
  const { register, sendRegistrationOTP } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendRegistrationOTP(email);
      setStep(2);
      setSuccess("Verification code sent to your email.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to send OTP. Please check the email address.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and create account
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      await register(email, otp, name, password, phone);
      setSuccess("Account created successfully! Redirecting to dashboard...");
      
      // Redirect to dashboard after 1.5 seconds
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create account. Please check your OTP and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left Side: Visual */}
      <div className="hidden md:block relative bg-midnight border-r border-cobalt/30">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-display text-5xl font-black text-acid glitch">NEW</div>
            <div className="font-display text-3xl text-cobalt mt-2">OPERATOR</div>
          </div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 w-full max-w-md">
          <button 
            onClick={() => navigate("/login")}
            className="flex items-center gap-2 font-mono text-xs text-smoke hover:text-acid transition mb-6"
          >
            <FiArrowLeft /> BACK TO LOGIN
          </button>

          <h2 className="font-display text-3xl font-bold mb-1">
            {step === 1 ? "CREATE ACCOUNT" : "VERIFY EMAIL"}
          </h2>
          <p className="font-mono text-xs text-smoke mb-6">
            {step === 1 
              ? "> Enter your details to receive a verification code." 
              : "> Enter the 6-digit code sent to your email to complete registration."}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-3 py-2 rounded font-mono text-xs mb-4 flex items-center gap-2">
              <span>⟩</span> {error}
            </div>
          )}

          {success && (
            <div className="bg-acid/10 border border-acid/40 text-acid px-3 py-2 rounded font-mono text-xs mb-4 flex items-center gap-2">
              <FiCheckCircle /> {success}
            </div>
          )}

          {/* STEP 1: Email Input */}
          {step === 1 && (
            <form onSubmit={handleSendOTP}>
              <label className="font-mono text-xs text-smoke block mb-1">EMAIL ADDRESS</label>
              <div className="relative mb-6">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="operator@ai-ods.com"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? "⟳ SENDING..." : "▶ SEND VERIFICATION CODE"}
              </button>
            </form>
          )}

          {/* STEP 2: OTP + Details */}
          {step === 2 && (
            <form onSubmit={handleRegister}>
              <label className="font-mono text-xs text-smoke block mb-1">6-DIGIT OTP</label>
              <div className="relative mb-4">
                <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50 tracking-widest"
                  placeholder="000000"
                />
              </div>

              <label className="font-mono text-xs text-smoke block mb-1">FULL NAME</label>
              <div className="relative mb-4">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="John Doe"
                />
              </div>

              <label className="font-mono text-xs text-smoke block mb-1">PASSWORD</label>
              <div className="relative mb-4">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="••••••••"
                />
                {/* ✅ ADD THIS LINE */}
                <PasswordStrength password={password} />
              </div>

              

              <label className="font-mono text-xs text-smoke block mb-1">PHONE (Optional)</label>
              <div className="relative mb-6">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="+1234567890"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? "⟳ CREATING ACCOUNT..." : "▶ COMPLETE REGISTRATION"}
              </button>
            </form>
          )}

          <p className="font-mono text-xs text-smoke text-center mt-6">
            Already an operator? <Link to="/login" className="text-acid hover:underline">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}