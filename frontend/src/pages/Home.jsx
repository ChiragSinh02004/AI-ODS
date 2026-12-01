import ScanZone from "../components/detection/ScanZone";

export default function Home() {
  return (
    <div className="min-h-screen px-8 py-12">
      <section className="text-center mb-12">
        <h1 className="font-display text-6xl font-black glitch">
          DETECT <span className="text-acid">ANYTHING</span>.
        </h1>
        <h2 className="font-display text-4xl font-bold text-cobalt mt-2">
          KNOW EVERYTHING.
        </h2>
        <p className="font-mono text-smoke mt-4 max-w-xl mx-auto">
          &gt; Multi-modal AI object detection. Real-time. Intelligent. Yours.
        </p>
      </section>

      <ScanZone />

      <section className="grid md:grid-cols-3 gap-6 mt-12 max-w-5xl mx-auto">
        {[
          { t: "5 INPUT MODES", d: "Camera · Upload · URL · Text→Image · Image→Text" },
          { t: "AI KNOWLEDGE",  d: "Instant info on every detected object" },
          { t: "SECURE",        d: "OTP auth · Encrypted · Private history" },
        ].map(c => (
          <div key={c.t} className="glass rounded-xl p-6">
            <h3 className="font-display text-acid text-lg">{c.t}</h3>
            <p className="font-mono text-sm text-smoke mt-2">{c.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}