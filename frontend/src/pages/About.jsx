import { FiCpu, FiEye, FiShield } from "react-icons/fi";

export default function About() {
  const features = [
    { icon: <FiEye />,   title: "REAL-TIME",  desc: "Sub-100ms detection latency via optimized YOLO pipeline." },
    { icon: <FiCpu />,   title: "MULTI-MODAL", desc: "Camera · Upload · URL · Text→Image · Image→Text." },
    { icon: <FiShield />, title: "PRIVATE",    desc: "End-to-end encrypted scans. Your data, your control." },
  ];
  const stats = [
    { n: "10K+", l: "Objects Trained" },
    { n: "5",    l: "Input Modes" },
    { n: "99.2%",l: "Accuracy" },
    { n: "24/7", l: "Uptime" },
  ];

  return (
    <div className="min-h-screen px-8 py-12 max-w-6xl mx-auto">
      <div className="glass rounded-2xl p-10 mb-8 text-center">
        <h1 className="font-display text-5xl font-black glitch">
          THE <span className="text-acid">MISSION</span>
        </h1>
        <p className="font-mono text-smoke mt-4 max-w-2xl mx-auto">
          &gt; To build the most intelligent, accessible, and transparent
          object detection system — where every pixel tells a story.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        {features.map(f => (
          <div key={f.title} className="glass rounded-xl p-6 hover:border-acid transition">
            <div className="text-acid text-3xl mb-3">{f.icon}</div>
            <h3 className="font-display text-lg text-ghost">{f.title}</h3>
            <p className="font-mono text-xs text-smoke mt-2">{f.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {stats.map(s => (
          <div key={s.l}>
            <div className="font-display text-4xl font-black text-acid">{s.n}</div>
            <div className="font-mono text-xs text-smoke mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}