import { useAuth } from "../context/AuthContext";
import { FiMail, FiPhone, FiUser, FiLogOut, FiEdit } from "react-icons/fi";

export default function Profile() {
  const { user, logout } = useAuth();
  const freeScans = 3, totalFree = 5;
  const pct = (freeScans / totalFree) * 100;

  return (
    <div className="min-h-screen px-8 py-10 max-w-4xl mx-auto">
      <h1 className="font-display text-4xl font-black mb-8">OPERATOR <span className="text-acid">PROFILE</span></h1>

      <div className="glass rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-acid to-cobalt flex items-center justify-center font-display text-4xl font-black text-midnight">
              {user?.name?.[0]?.toUpperCase() || "O"}
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-acid animate-pulse-acid" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold">{user?.name || "Operator"}</div>
            <div className="font-mono text-xs text-smoke mt-1">TIER: <span className="text-acid">FREE</span></div>
            <div className="font-mono text-xs text-smoke">JOINED: 2026-11-27</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {[
            { icon: <FiUser />,  label: "Name",  value: user?.name || "—" },
            { icon: <FiMail />,  label: "Email", value: user?.email || "—" },
            { icon: <FiPhone />, label: "Phone", value: user?.phone || "—" },
          ].map(f => (
            <div key={f.label} className="bg-midnight/40 border border-cobalt/20 rounded-lg p-4 flex items-center gap-3">
              <div className="text-acid text-xl">{f.icon}</div>
              <div>
                <div className="font-mono text-xs text-smoke">{f.label}</div>
                <div className="font-mono text-sm">{f.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-display text-lg">USAGE METER</h3>
          <span className="font-mono text-xs text-acid">{freeScans}/{totalFree} FREE SCANS</span>
        </div>
        <div className="h-3 bg-midnight/60 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cobalt to-acid transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="font-mono text-xs text-smoke mt-3">⟩ Upgrade to PRO for unlimited scans and API access.</p>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 glass py-3 rounded-lg font-mono text-sm hover:border-acid transition flex items-center justify-center gap-2">
          <FiEdit /> EDIT PROFILE
        </button>
        <button onClick={logout} className="flex-1 bg-red-500/10 border border-red-500/40 text-red-400 py-3 rounded-lg font-mono text-sm hover:bg-red-500/20 transition flex items-center justify-center gap-2">
          <FiLogOut /> LOGOUT
        </button>
      </div>
    </div>
  );
}