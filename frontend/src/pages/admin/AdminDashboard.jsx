import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { FiUsers, FiActivity, FiCheckCircle, FiTarget, FiTrendingUp, FiClock } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    verified_users: 0,
    total_scans_used: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/users/admin/stats/");
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      icon: <FiUsers />,
      label: "Total Users",
      value: stats.total_users,
      color: "text-acid",
      bgColor: "bg-acid/10",
    },
    {
      icon: <FiActivity />,
      label: "Active Users",
      value: stats.active_users,
      color: "text-cobalt",
      bgColor: "bg-cobalt/10",
    },
    {
      icon: <FiCheckCircle />,
      label: "Verified Users",
      value: stats.verified_users,
      color: "text-terminal",
      bgColor: "bg-terminal/10",
    },
    {
      icon: <FiTarget />,
      label: "Total Scans",
      value: stats.total_scans_used,
      color: "text-acid",
      bgColor: "bg-acid/10",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-mono text-acid text-xl">⟩ LOADING ADMIN DATA...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 md:px-10 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="font-mono text-xs text-smoke mb-1">&gt; ADMIN CONTROL PANEL</div>
        <h1 className="font-display text-4xl md:text-5xl font-black text-white">
          SYSTEM <span className="text-acid">OVERVIEW</span>
        </h1>
        <p className="font-mono text-sm text-smoke mt-2">
          Welcome back, <span className="text-acid">{user?.name || "Admin"}</span>. Here's what's happening in the neural network.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, idx) => (
          <div key={idx} className="glass rounded-xl p-5 hover:border-acid/50 transition-all group">
            <div className={`${stat.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${stat.color} text-2xl group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div className="font-display text-3xl font-black text-white">{stat.value}</div>
            <div className="font-mono text-xs text-smoke mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="glass rounded-xl p-6">
          <h3 className="font-display text-lg mb-4 flex items-center gap-2 text-white">
            <FiTrendingUp className="text-acid" /> QUICK ACTIONS
          </h3>
          <div className="space-y-3">
            <Link
              to="/admin/users"
              className="block w-full bg-midnight/40 border border-cobalt/20 rounded-lg p-4 hover:border-acid/50 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-sm text-white group-hover:text-acid transition-colors">Manage Users</div>
                  <div className="font-mono text-xs text-smoke mt-1">View, edit, and delete user accounts</div>
                </div>
                <FiUsers className="text-cobalt text-xl" />
              </div>
            </Link>
            <Link
              to="/dashboard"
              className="block w-full bg-midnight/40 border border-cobalt/20 rounded-lg p-4 hover:border-acid/50 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-sm text-white group-hover:text-acid transition-colors">View User Dashboard</div>
                  <div className="font-mono text-xs text-smoke mt-1">See the system as a regular user</div>
                </div>
                <FiActivity className="text-cobalt text-xl" />
              </div>
            </Link>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <h3 className="font-display text-lg mb-4 flex items-center gap-2 text-white">
            <FiClock className="text-acid" /> SYSTEM STATUS
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-smoke border-l-2 border-acid/40 pl-3 py-1 bg-midnight/30 rounded-r">
              <span>[SYSTEM] Database connection: MSSQL</span>
              <span className="text-acid">● ONLINE</span>
            </div>
            <div className="flex items-center justify-between text-smoke border-l-2 border-cobalt/40 pl-3 py-1 bg-midnight/30 rounded-r">
              <span>[SYSTEM] YOLOv8n model: 6.2MB</span>
              <span className="text-acid">● LOADED</span>
            </div>
            <div className="flex items-center justify-between text-smoke border-l-2 border-terminal/40 pl-3 py-1 bg-midnight/30 rounded-r">
              <span>[SYSTEM] Email service: Gmail SMTP</span>
              <span className="text-acid">● ACTIVE</span>
            </div>
            <div className="flex items-center justify-between text-smoke border-l-2 border-cobalt/40 pl-3 py-1 bg-midnight/30 rounded-r">
              <span>[SYSTEM] API endpoints: 12 active</span>
              <span className="text-acid">● READY</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="glass rounded-xl p-6">
        <h3 className="font-display text-lg mb-4 flex items-center gap-2 text-white">
          <FiActivity className="text-acid" /> RECENT ACTIVITY
        </h3>
        <div className="text-center py-8 text-smoke font-mono text-sm">
          <div className="text-cobalt text-4xl mb-3">⟩</div>
          <p>No recent activity to display.</p>
          <p className="text-xs mt-2">Activity tracking will be available in the next update.</p>
        </div>
      </div>
    </div>
  );
}