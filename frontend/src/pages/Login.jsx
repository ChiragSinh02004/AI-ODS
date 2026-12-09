import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom"; // ✅ Removed useSearchParams
import { useAuth } from "../context/AuthContext";
import { FiMail, FiLock, FiUser, FiShield, FiAlertTriangle } from "react-icons/fi";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("user"); // "user" or "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ 100% FOOLPROOF: Uses native browser API, works in ALL React Router versions
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("mode") === "admin") {
      setLoginType("admin");
    }
  }, []); // Empty dependency array is perfectly safe here

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await login(email, password);

      // Smart redirect based on login type and user role
      if (loginType === "admin") {
        // Admin mode: must be staff
        if (res.user && res.user.is_staff) {
          navigate("/admin/dashboard");
        } else {
          // Log them out and show error
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setError("⚠️ ACCESS DENIED: This account does not have admin privileges.");
        }
      } else {
        // User mode: redirect to dashboard
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isAdminMode = loginType === "admin";

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left Side: Visual (Changes based on login type) */}
      <div className={`hidden md:block relative border-r ${
        isAdminMode 
          ? "bg-gradient-to-br from-midnight via-midnight to-red-900/20 border-acid/30" 
          : "bg-midnight border-cobalt/30"
      }`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            {isAdminMode ? (
              <>
                <div className="font-display text-5xl font-black text-white mb-2">
                  CONTROL <span className="text-acid">CENTER</span>
                </div>
                <div className="font-mono text-sm text-smoke mt-2">
                  &gt; RESTRICTED ACCESS ZONE
                </div>
                <div className="mt-6 flex items-center justify-center gap-2">
                  <FiShield className="text-acid text-2xl" />
                  <span className="font-mono text-xs text-acid">ADMIN MODE</span>
                </div>
              </>
            ) : (
              <>
                <div className="font-display text-5xl font-black text-acid glitch">SYSTEM</div>
                <div className="font-display text-3xl text-cobalt mt-2">ACCESS</div>
              </>
            )}
          </div>
        </div>

        {/* Corner Decorations */}
        {isAdminMode && (
          <>
            <div className="absolute top-6 left-6 text-acid font-mono text-2xl">┌</div>
            <div className="absolute top-6 right-6 text-acid font-mono text-2xl">┐</div>
            <div className="absolute bottom-6 left-6 text-acid font-mono text-2xl">└</div>
            <div className="absolute bottom-6 right-6 text-acid font-mono text-2xl">┘</div>
          </>
        )}
      </div>

      {/* Right Side: Form */}
      <div className="flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 w-full max-w-md">
          {/* Role Selector Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-midnight/60 rounded-lg border border-cobalt/30">
            <button
              onClick={() => {
                setLoginType("user");
                setError("");
              }}
              className={`flex-1 py-2.5 rounded-md font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                loginType === "user"
                  ? "bg-acid text-midnight shadow-[0_0_12px_#D4FF24]"
                  : "text-smoke hover:text-white"
              }`}
            >
              <FiUser /> OPERATOR
            </button>
            <button
              onClick={() => {
                setLoginType("admin");
                setError("");
              }}
              className={`flex-1 py-2.5 rounded-md font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                loginType === "admin"
                  ? "bg-acid text-midnight shadow-[0_0_12px_#D4FF24]"
                  : "text-smoke hover:text-white"
              }`}
            >
              <FiShield /> ADMIN
            </button>
          </div>

          {/* Header */}
          <h2 className="font-display text-3xl font-bold mb-1">
            {isAdminMode ? "ADMIN ACCESS" : "OPERATOR LOGIN"}
          </h2>
          <p className="font-mono text-xs text-smoke mb-6">
            {isAdminMode
              ? "> Enter administrator credentials to access the control panel."
              : "> Enter your credentials to access the detection system."}
          </p>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-3 py-2 rounded font-mono text-xs mb-4 flex items-center gap-2">
              <FiAlertTriangle /> {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin}>
            <label className="font-mono text-xs text-smoke block mb-1">EMAIL ADDRESS</label>
            <div className="relative mb-4">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full bg-midnight/60 border border-cobalt/40 rounded pl-10 pr-3 py-2 font-mono text-sm focus:border-acid outline-none disabled:opacity-50"
                placeholder={isAdminMode ? "admin@ai-ods.com" : "operator@ai-ods.com"}
              />
            </div>

            <label className="font-mono text-xs text-smoke block mb-1">PASSWORD</label>
            <div className="relative mb-2">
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
            </div>

            {/* Forgot Password Link (Only for user mode) */}
            {!isAdminMode && (
              <div className="text-right mb-4">
                <Link to="/forgot-password" className="font-mono text-xs text-cobalt hover:text-acid transition">
                  Forgot password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-display font-bold tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                isAdminMode
                  ? "bg-acid text-midnight hover:shadow-[0_0_25px_#D4FF24]"
                  : "bg-acid text-midnight hover:shadow-[0_0_20px_#D4FF24]"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-midnight border-t-transparent rounded-full animate-spin" />
                  AUTHENTICATING...
                </>
              ) : (
                <>
                  {isAdminMode ? <FiShield /> : <FiUser />}
                  {isAdminMode ? "ACCESS CONTROL PANEL" : "LOGIN"}
                </>
              )}
            </button>
          </form>

          {/* Register Link (Only for user mode) */}
          {!isAdminMode && (
            <p className="font-mono text-xs text-smoke text-center mt-6">
              New operator? <Link to="/register" className="text-acid hover:underline">Register here</Link>
            </p>
          )}

          {/* Admin Mode Footer Info */}
          {isAdminMode && (
            <div className="mt-6 pt-4 border-t border-cobalt/20">
              <div className="font-mono text-[10px] text-smoke/60 text-center space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-acid animate-pulse" />
                  SYSTEM ONLINE
                </div>
                <div>⟩ Unauthorized access attempts are logged.</div>
              </div>
            </div>
          )}

          {/* Switch Mode Hint */}
          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setLoginType(isAdminMode ? "user" : "admin");
                setError("");
              }}
              className="font-mono text-[10px] text-smoke hover:text-acid transition-colors"
            >
              {isAdminMode ? "← Switch to Operator Login" : "Need admin access? →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}