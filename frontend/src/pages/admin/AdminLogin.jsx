import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiMail, FiLock, FiShield, FiAlertTriangle, FiTerminal } from "react-icons/fi";

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await login(email, password);
      
      // Check if user is staff (admin)
      if (res.user && res.user.is_staff) {
        navigate("/admin/dashboard");
      } else {
        // If not staff, log them out and show error
        localStorage.clear();
        setError("⚠️ ACCESS DENIED: This account does not have admin privileges.");
        setLoading(false);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid credentials. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-midnight">
      {/* Left Side: Admin Visual Theme */}
      <div className="hidden md:flex relative bg-gradient-to-br from-midnight via-midnight to-cobalt/10 border-r border-acid/30 overflow-hidden">
        {/* Animated Grid Background */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="w-full h-full"
            style={{
              backgroundImage: `
                linear-gradient(rgba(212, 255, 36, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212, 255, 36, 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        {/* Glowing Orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <div className="absolute inset-0 bg-acid/20 rounded-full blur-[100px] animate-pulse" />
            <div className="relative w-64 h-64 rounded-full border-2 border-acid/40 flex items-center justify-center">
              <div className="w-48 h-48 rounded-full border border-acid/30 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border border-acid/20 flex items-center justify-center">
                  <FiShield className="text-6xl text-acid animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Text Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10">
          <div className="font-mono text-xs text-acid mb-4 tracking-widest">
            ═══════════════════════
          </div>
          <div className="font-display text-5xl font-black text-white mb-2">
            CONTROL <span className="text-acid">CENTER</span>
          </div>
          <div className="font-mono text-sm text-smoke mt-2">
            &gt; RESTRICTED ACCESS ZONE
          </div>
          <div className="font-mono text-xs text-acid mt-4 tracking-widest">
            ═══════════════════════
          </div>
          <div className="mt-8 font-mono text-[10px] text-smoke/60 space-y-1">
            <div>⟩ AUTHORIZATION LEVEL: ADMIN</div>
            <div>⟩ CLEARANCE REQUIRED: STAFF</div>
            <div>⟩ STATUS: <span className="text-acid">SECURE</span></div>
          </div>
        </div>

        {/* Corner Decorations */}
        <div className="absolute top-6 left-6 text-acid font-mono text-2xl">┌</div>
        <div className="absolute top-6 right-6 text-acid font-mono text-2xl">┐</div>
        <div className="absolute bottom-6 left-6 text-acid font-mono text-2xl">└</div>
        <div className="absolute bottom-6 right-6 text-acid font-mono text-2xl">┘</div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex items-center justify-center p-8 bg-midnight">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-acid/10 border border-acid/40 flex items-center justify-center">
                <FiShield className="text-2xl text-acid" />
              </div>
              <div>
                <div className="font-mono text-xs text-acid tracking-widest">SECURE LOGIN</div>
                <h1 className="font-display text-3xl font-black text-white">ADMIN ACCESS</h1>
              </div>
            </div>
            <p className="font-mono text-xs text-smoke">
              &gt; Enter your administrator credentials to access the control panel.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-4 py-3 rounded-lg font-mono text-xs mb-6 flex items-start gap-2">
              <FiAlertTriangle className="text-lg mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="font-mono text-xs text-smoke block mb-2 tracking-wider">
                &gt; ADMIN EMAIL
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-acid text-lg" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border-2 border-cobalt/40 rounded-lg pl-12 pr-4 py-3 font-mono text-sm text-white focus:border-acid focus:shadow-[0_0_15px_rgba(212,255,36,0.2)] outline-none transition disabled:opacity-50"
                  placeholder="admin@ai-ods.com"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-xs text-smoke block mb-2 tracking-wider">
                &gt; SECURITY KEY
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-acid text-lg" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-midnight/60 border-2 border-cobalt/40 rounded-lg pl-12 pr-4 py-3 font-mono text-sm text-white focus:border-acid focus:shadow-[0_0_15px_rgba(212,255,36,0.2)] outline-none transition disabled:opacity-50"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-lg bg-acid text-midnight font-display font-bold text-lg tracking-wider hover:shadow-[0_0_25px_#D4FF24] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-midnight border-t-transparent rounded-full animate-spin" />
                  AUTHENTICATING...
                </>
              ) : (
                <>
                  <FiTerminal className="group-hover:animate-pulse" />
                  ACCESS CONTROL PANEL
                </>
              )}
            </button>
          </form>

          {/* Footer Info */}
          <div className="mt-8 pt-6 border-t border-cobalt/20">
            <div className="flex items-center justify-between font-mono text-[10px] text-smoke">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-acid animate-pulse" />
                SYSTEM ONLINE
              </div>
              <div>ENCRYPTION: AES-256</div>
            </div>
            <div className="mt-3 font-mono text-[10px] text-smoke/60 text-center">
              ⟩ Unauthorized access attempts are logged and monitored.
            </div>
          </div>

          {/* Back to User Login */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/login")}
              className="font-mono text-xs text-smoke hover:text-acid transition-colors"
            >
              ← Return to User Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}