import { useState, useEffect } from "react";
import { FiSearch, FiCalendar, FiFolder, FiLogIn } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function History() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadHistory();
    else setLoading(false);
  }, [user]);

  const loadHistory = async () => {
    try {
      const res = await api.get("/history/scans/");
      setScans(res.data || []);
    } catch {
      setScans([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = scans.filter((s) =>
    !filter || (s.objects || []).some((o) => o.label?.toLowerCase().includes(filter.toLowerCase()))
  );

  if (!user) {
    return (
      <div className="min-h-screen px-8 py-16 max-w-4xl mx-auto text-center">
        <div className="glass rounded-2xl p-12 border border-cobalt/20">
          <FiFolder className="text-6xl text-cobalt/40 mx-auto mb-4" />
          <h1 className="font-display text-3xl font-black text-ghost mb-2">SCAN HISTORY</h1>
          <p className="font-mono text-sm text-smoke mb-6">
            Zero scans recorded. Log in to save and track your object detection scans.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-acid text-midnight px-6 py-3 rounded-lg font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition"
          >
            <FiLogIn /> LOGIN NOW
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-mono text-acid">⟩ LOADING HISTORY...</div>;
  }

  return (
    <div className="min-h-screen px-8 py-10 max-w-7xl mx-auto">
      <h1 className="font-display text-4xl font-black mb-2">
        SCAN <span className="text-acid">HISTORY</span>
      </h1>
      <p className="font-mono text-sm text-smoke mb-8">&gt; {scans.length} total records</p>

      <div className="glass rounded-xl p-4 mb-6 flex gap-3 items-center">
        <FiSearch className="text-smoke" />
        <input
          placeholder="Filter by object type..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 bg-transparent outline-none font-mono text-sm text-ghost placeholder-smoke/50"
        />
        <FiCalendar className="text-smoke" />
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center border border-dashed border-cobalt/30">
          <FiFolder className="text-5xl text-cobalt/40 mx-auto mb-3" />
          <h3 className="font-display text-xl text-ghost mb-2">NO SCANS FOUND</h3>
          <p className="font-mono text-xs text-smoke">
            {scans.length === 0 ? "Start your first scan to build your history." : "No scans match your filter."}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <div key={s.id} className="glass rounded-xl p-5 hover:border-acid transition cursor-pointer group">
              <div className="aspect-video rounded-lg bg-midnight/60 border border-cobalt/30 flex items-center justify-center text-6xl mb-4 relative overflow-hidden">
                {s.image_path ? (
                  <img src={s.image_path} alt="scan" className="w-full h-full object-cover" />
                ) : (
                  <span>🖼️</span>
                )}
                <div className="absolute top-2 left-2 font-mono text-xs text-acid">#{String(s.id).padStart(3, "0")}</div>
                <div className="absolute inset-x-0 h-0.5 bg-acid/60 animate-scan opacity-0 group-hover:opacity-100" />
              </div>
              <div className="font-mono text-xs text-smoke mb-2">{new Date(s.created_at).toLocaleString()}</div>
              <div className="flex flex-wrap gap-1 mb-3">
                {(s.objects || []).map((o, i) => (
                  <span key={i} className="text-xs font-mono px-2 py-0.5 rounded bg-acid/10 border border-acid/30 text-acid">
                    {o.label}
                  </span>
                ))}
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-smoke">MODE</span>
                <span className="font-display font-bold text-terminal uppercase">{s.input_mode}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}