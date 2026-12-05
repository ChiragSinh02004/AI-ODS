import { useAuth } from "../context/AuthContext";
import { FiEye, FiTarget, FiTrendingUp, FiClock, FiCamera, FiUpload, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();

  // Dynamic stats based on real user data from backend
  const scansUsed = user?.free_scans_used || 0;
  const maxFreeScans = 5;
  const remainingScans = Math.max(0, maxFreeScans - scansUsed);
  const usagePercentage = Math.min(100, (scansUsed / maxFreeScans) * 100);

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : new Date().toLocaleDateString();

  const stats = [
    { icon: <FiEye />, label: "Total Scans", value: scansUsed.toString(), color: "text-acid" },
    { icon: <FiTarget />, label: "Objects Found", value: "0", color: "text-cobalt" }, // Placeholder until history is built
    { icon: <FiTrendingUp />, label: "Avg Accuracy", value: "0%", color: "text-terminal" }, // Placeholder
    { icon: <FiClock />, label: "Free Scans Left", value: `${remainingScans}/${maxFreeScans}`, color: "text-acid" },
  ];

  const systemLogs = [
    "[SYSTEM] User session authenticated successfully.",
    `[SYSTEM] Welcome, ${user?.name || "Operator"}. Access level: ${user?.is_staff ? "ADMIN" : "FREE"}.`,
    "[SYSTEM] YOLOv8n model loaded and ready (6.2MB).",
    "[SYSTEM] Database connection established (MSSQL).",
    "[SYSTEM] Awaiting input from operator...",
  ];

  return (
    <div className="min-h-screen px-6 md:px-10 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs text-smoke mb-1">&gt; WELCOME BACK, OPERATOR</div>
          <h1 className="font-display text-4xl md:text-5xl font-black text-white">
            {user?.name?.toUpperCase() || "UNKNOWN"}
          </h1>
          <div className="flex flex-wrap gap-4 mt-3 font-mono text-sm text-smoke">
            <span className="flex items-center gap-1">
              <FiUser className="text-cobalt" /> Tier: <span className="text-acid">FREE</span>
            </span>
            <span className="flex items-center gap-1">
              <FiClock className="text-cobalt" /> Joined: {joinedDate}
            </span>
            {user?.is_staff && (
              <span className="flex items-center gap-1 text-red-400 font-bold animate-pulse">
                [ADMIN ACCESS GRANTED]
              </span>
            )}
          </div>
        </div>
        
        <div className="flex gap-3">
          <Link to="/profile" className="glass px-4 py-2 rounded-lg font-mono text-xs hover:border-acid transition-all flex items-center gap-2">
            <FiUser /> PROFILE
          </Link>
          <button 
            onClick={logout}
            className="bg-red-500/10 border border-red-500/40 text-red-400 px-4 py-2 rounded-lg font-mono text-xs hover:bg-red-500/20 transition-all flex items-center gap-2"
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s, idx) => (
          <div key={idx} className="glass rounded-xl p-5 hover:border-acid/50 transition-colors group">
            <div className={`${s.color} text-2xl mb-3 group-hover:scale-110 transition-transform`}>{s.icon}</div>
            <div className="font-display text-3xl font-black text-white">{s.value}</div>
            <div className="font-mono text-xs text-smoke mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left: Empty State / Call to Action */}
        <div className="md:col-span-2 glass rounded-xl p-8 flex flex-col items-center justify-center text-center min-h-[300px] border-dashed border-2 border-cobalt/30 relative overflow-hidden">
          <div className="w-20 h-20 rounded-full bg-cobalt/10 flex items-center justify-center mb-4 border border-cobalt/30">
            <FiCamera className="text-4xl text-cobalt" />
          </div>
          <h3 className="font-display text-2xl font-bold text-white mb-2">NO SCANS DETECTED YET</h3>
          <p className="font-mono text-sm text-smoke max-w-md mb-6">
            Your detection history is empty. Initialize your first scan to start building your object recognition database and view analytics here.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 bg-acid text-midnight px-6 py-3 rounded-lg font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition-all"
            >
              <FiUpload /> START NEW SCAN
            </Link>
            <Link
              to="/guide"
              className="flex items-center justify-center gap-2 glass px-6 py-3 rounded-lg font-mono text-sm hover:border-acid transition-all"
            >
              VIEW GUIDE
            </Link>
          </div>
        </div>

        {/* Right: System Log & Usage Meter */}
        <div className="glass rounded-xl p-6 flex flex-col">
          <h3 className="font-display text-lg mb-4 flex items-center gap-2 text-white">
            <span className="w-2 h-2 rounded-full bg-acid animate-pulse" /> SYSTEM LOG
          </h3>
          <div className="space-y-3 font-mono text-xs flex-1">
            {systemLogs.map((log, i) => (
              <div key={i} className="text-smoke border-l-2 border-cobalt/40 pl-3 py-1 bg-midnight/30 rounded-r">
                <span className="text-cobalt/60 mr-2">[{new Date().toLocaleTimeString()}]</span>
                {log}
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-lg bg-acid/5 border border-acid/20">
            <div className="font-mono text-xs text-acid mb-2 flex justify-between">
              <span>&gt; USAGE METER</span>
              <span>{Math.round(usagePercentage)}%</span>
            </div>
            <div className="w-full h-2 bg-midnight/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cobalt to-acid transition-all duration-1000"
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 font-mono text-[10px] text-smoke">
              <span>{scansUsed} USED</span>
              <span>{maxFreeScans} TOTAL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}