import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { FiEye, FiTarget, FiTrendingUp, FiClock, FiCamera, FiUpload, FiUser, FiImage, FiRefreshCw } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();
  
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const maxFreeScans = 5;
  const scansUsed = user?.free_scans_used || 0;
  const remainingScans = Math.max(0, maxFreeScans - scansUsed);
  const usagePercentage = Math.min(100, (scansUsed / maxFreeScans) * 100);

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : new Date().toLocaleDateString();

  // ✅ FIX: Moved fetchDashboardData INSIDE useEffect to prevent React Hook dependency errors
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const response = await api.get("/history/");
        const scanData = Array.isArray(response.data) ? response.data : [];
        setScans(scanData);
        setLastUpdated(new Date());
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        setScans([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchDashboardData();
  }, [user]); // ✅ Empty dependency warning is now gone

  // Calculate REAL stats
  const totalScans = scans.length;
  const totalObjects = scans.reduce((sum, scan) => sum + (scan.object_count || 0), 0);
  
  const allConfidences = scans.flatMap(scan => 
    (scan.detected_objects || []).map(obj => parseFloat(obj.confidence))
  );
  const avgAccuracy = allConfidences.length > 0
    ? (allConfidences.reduce((sum, val) => sum + val, 0) / allConfidences.length).toFixed(1)
    : "0.0";

  const recentScans = scans.slice(0, 3);

  // Dynamic system logs
  const generateSystemLogs = () => {
    const now = new Date();
    const logs = [
      {
        time: new Date(now.getTime() - 5000).toLocaleTimeString(),
        message: "User session authenticated successfully.",
        type: "success"
      },
      {
        time: new Date(now.getTime() - 3000).toLocaleTimeString(),
        message: `Welcome, ${user?.name || "Operator"}. Access level: ${user?.is_staff ? "ADMIN" : "FREE"}.`,
        type: "info"
      },
      {
        time: new Date(now.getTime() - 2000).toLocaleTimeString(),
        message: "YOLOv8n model loaded and ready (6.2MB).",
        type: "info"
      },
      {
        time: new Date(now.getTime() - 1000).toLocaleTimeString(),
        message: "Database connection established (MSSQL).",
        type: "success"
      }
    ];

    if (totalScans > 0) {
      logs.push({
        time: new Date(now.getTime() - 500).toLocaleTimeString(),
        message: `Loaded ${totalScans} scan(s) with ${totalObjects} detected object(s).`,
        type: "success"
      });

      const latestScan = scans[0];
      logs.push({
        time: new Date(latestScan.created_at).toLocaleTimeString(),
        message: `Last scan: ${latestScan.input_mode?.toUpperCase()} mode, ${latestScan.object_count || 0} objects detected.`,
        type: "scan"
      });
    } else {
      logs.push({
        time: now.toLocaleTimeString(),
        message: "Awaiting first scan from operator...",
        type: "warning"
      });
    }

    return logs;
  };

  const systemLogs = generateSystemLogs();

  const stats = [
    { icon: <FiEye />, label: "Total Scans", value: totalScans.toString(), color: "text-acid" },
    { icon: <FiTarget />, label: "Objects Found", value: totalObjects.toString(), color: "text-cobalt" },
    { icon: <FiTrendingUp />, label: "Avg Accuracy", value: `${avgAccuracy}%`, color: "text-terminal" },
    { icon: <FiClock />, label: "Free Scans Left", value: `${remainingScans}/${maxFreeScans}`, color: "text-acid" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-mono text-acid text-xl">⟩ LOADING DASHBOARD DATA...</div>
      </div>
    );
  }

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
        {/* Left: Recent Scans OR Empty State */}
        <div className="md:col-span-2 glass rounded-xl p-6 min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg flex items-center gap-2 text-white">
              <FiImage className="text-acid" /> RECENT SCANS
            </h3>
            <button
              onClick={() => {
                // ✅ FIX: Inline refresh function to avoid dependency issues
                setLoading(true);
                api.get("/history/")
                  .then(response => {
                    const scanData = Array.isArray(response.data) ? response.data : [];
                    setScans(scanData);
                    setLastUpdated(new Date());
                  })
                  .catch(error => {
                    console.error("Failed to refresh:", error);
                  })
                  .finally(() => setLoading(false));
              }}
              className="font-mono text-xs text-cobalt hover:text-acid transition-colors flex items-center gap-1"
              title="Refresh data"
            >
              <FiRefreshCw className={loading ? "animate-spin" : ""} /> REFRESH
            </button>
          </div>

          {recentScans.length > 0 ? (
            <div className="space-y-3">
              {recentScans.map((scan) => (
                <div key={scan.id} className="flex items-center gap-4 p-3 bg-midnight/40 rounded-lg border border-cobalt/20 hover:border-acid/40 transition-colors">
                  <div className="w-16 h-16 rounded-lg bg-midnight/60 border border-cobalt/30 overflow-hidden shrink-0">
                    {scan.image_url ? (
                      <img 
                        src={scan.image_url} 
                        alt={`Scan ${scan.id}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiImage className="text-cobalt text-xl" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm text-white font-bold">Scan #{scan.id}</div>
                    <div className="font-mono text-xs text-smoke flex items-center gap-2 mt-1">
                      <span className="text-acid">{scan.input_mode?.toUpperCase()}</span>
                      <span className="text-cobalt/40">•</span>
                      <span>{new Date(scan.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm text-terminal font-bold">{scan.object_count || 0}</div>
                    <div className="font-mono text-[10px] text-smoke">OBJECTS</div>
                  </div>
                </div>
              ))}

              {totalScans > 3 && (
                <Link 
                  to="/history"
                  className="block text-center font-mono text-xs text-acid hover:underline mt-4"
                >
                  ⟩ View all {totalScans} scans →
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center min-h-[250px]">
              <div className="w-20 h-20 rounded-full bg-cobalt/10 flex items-center justify-center mb-4 border border-cobalt/30">
                <FiCamera className="text-4xl text-cobalt" />
              </div>
              <h3 className="font-display text-2xl font-bold text-white mb-2">NO SCANS DETECTED YET</h3>
              <p className="font-mono text-sm text-smoke max-w-md mb-6">
                Your detection history is empty. Initialize your first scan to start building your object recognition database.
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
          )}
        </div>

        {/* Right: System Log & Usage Meter */}
        <div className="glass rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg flex items-center gap-2 text-white">
              <span className="w-2 h-2 rounded-full bg-acid animate-pulse" /> SYSTEM LOG
            </h3>
            {lastUpdated && (
              <span className="font-mono text-[10px] text-smoke">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
          
          <div className="space-y-2 font-mono text-xs flex-1 max-h-[300px] overflow-y-auto">
            {systemLogs.map((log, i) => (
              <div 
                key={i} 
                className={`border-l-2 pl-3 py-1 bg-midnight/30 rounded-r ${
                  log.type === "success" ? "border-acid/60 text-acid" :
                  log.type === "warning" ? "border-yellow-500/60 text-yellow-400" :
                  log.type === "scan" ? "border-cobalt/60 text-cobalt" :
                  "border-cobalt/40 text-smoke"
                }`}
              >
                <span className="text-smoke/60 mr-2">[{log.time}]</span>
                {log.message}
              </div>
            ))}
          </div>

          {/* Usage Meter */}
          <div className="mt-6 p-4 rounded-lg bg-acid/5 border border-acid/20">
            <div className="font-mono text-xs text-acid mb-2 flex justify-between">
              <span>&gt; USAGE METER</span>
              <span className={usagePercentage >= 80 ? "text-red-400 animate-pulse" : ""}>
                {Math.round(usagePercentage)}%
              </span>
            </div>
            <div className="w-full h-2 bg-midnight/60 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${
                  usagePercentage >= 80 
                    ? "bg-gradient-to-r from-red-500 to-red-400" 
                    : "bg-gradient-to-r from-cobalt to-acid"
                }`}
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 font-mono text-[10px] text-smoke">
              <span>{scansUsed} USED</span>
              <span>{remainingScans} REMAINING</span>
            </div>
            {usagePercentage >= 80 && (
              <div className="mt-2 font-mono text-[10px] text-red-400 text-center animate-pulse">
                ⚠️ APPROACHING LIMIT
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}