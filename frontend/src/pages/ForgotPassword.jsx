import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiKey, FiArrowLeft, FiCheckCircle } from "react-icons/fi";

export default function ForgotPassword() {
  const { sendForgotPasswordOTP, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1: Send OTP to email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendForgotPasswordOTP(email);
      setStep(2);
      setSuccess("Verification code sent to your email.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to send OTP. Please check the email address.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(email, otp, newPassword);
      setSuccess("Password reset successfully! Redirecting to login...");
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to reset password. Please check your OTP and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left Side: Visual (Same as Login) */}
      <div className="hidden md:block relative bg-midnight border-r border-cobalt/30">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-display text-5xl font-black text-acid glitch">SYSTEM</div>
            <div className="font-display text-3xl text-cobalt mt-2">RECOVERY</div>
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
            {step === 1 ? "RESET PASSWORD" : "VERIFY & RESET"}
          </h2>
          <p className="font-mono text-xs text-smoke mb-6">
            {step === 1 
              ? "> Enter your registered email to receive a recovery code." 
              : "> Enter the 6-digit code and your new password."}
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
              <label className="font-mono text-xs text-smoke block mb-1">REGISTERED EMAIL</label>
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
                {loading ? "⟳ SENDING..." : "▶ SEND RECOVERY CODE"}
              </button>
            </form>
          )}

          {/* STEP 2: OTP + New Password */}
          {step === 2 && (
            <form onSubmit={handleResetPassword}>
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

              <label className="font-mono text-xs text-smoke block mb-1">NEW PASSWORD</label>
              <div className="relative mb-4">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="••••••••"
                />
              </div>

              <label className="font-mono text-xs text-smoke block mb-1">CONFIRM PASSWORD</label>
              <div className="relative mb-6">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? "⟳ RESETTING..." : "▶ RESET PASSWORD"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}