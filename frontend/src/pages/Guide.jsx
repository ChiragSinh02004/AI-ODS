import { useState } from "react";
import { FiUpload, FiCamera, FiCpu, FiSearch } from "react-icons/fi";

export default function Guide() {
  const steps = [
    { icon: <FiUpload />,  t: "CHOOSE INPUT",  d: "Select from 5 input modes: Camera, Upload, URL, Text→Image, Image→Text." },
    { icon: <FiCamera />,  t: "CAPTURE / UPLOAD", d: "Provide your media. URL mode accepts any public image link." },
    { icon: <FiCpu />,     t: "AI ANALYSIS",   d: "Our YOLO-based engine detects objects with bounding boxes and confidence scores." },
    { icon: <FiSearch />,  t: "EXPLORE INFO",  d: "Click any detected object to see AI-generated knowledge: history, uses, facts." },
  ];
  const faqs = [
    { q: "Is it really free for first-time users?", a: "Yes — 5 free scans on signup. No credit card required." },
    { q: "Which models power detection?", a: "YOLOv8 + custom-trained classifiers for object info." },
    { q: "Is my data stored?", a: "Only if you're logged in. Guests' scans are ephemeral." },
    { q: "Can I use it commercially?", a: "Pro tier includes commercial license and API access." },
  ];
  const [open, setOpen] = useState(0);

  return (
    <div className="min-h-screen px-8 py-12 max-w-5xl mx-auto">
      <h1 className="font-display text-5xl font-black text-center mb-10 glitch">
        USER <span className="text-acid">GUIDE</span>
      </h1>

      <div className="space-y-4 mb-12">
        {steps.map((s, i) => (
          <div key={i} className="glass rounded-xl p-6 flex items-start gap-5">
            <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-acid/10 border border-acid/40 flex items-center justify-center text-acid text-2xl">
              {s.icon}
            </div>
            <div className="flex-1">
              <div className="font-mono text-xs text-smoke">STEP 0{i+1}</div>
              <h3 className="font-display text-xl text-acid mt-1">{s.t}</h3>
              <p className="font-mono text-sm text-ghost mt-2">{s.d}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl font-bold mb-6">FAQ</h2>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={i} className="glass rounded-lg overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? -1 : i)}
              className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-acid/5 transition"
            >
              <span className="font-mono text-sm">{f.q}</span>
              <span className="text-acid text-xl">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && (
              <div className="px-6 pb-4 font-mono text-xs text-smoke border-t border-cobalt/20 pt-3">
                {f.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}