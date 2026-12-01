import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NeuralCanvas from "../components/ui/NeuralCanvas";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      nav("/dashboard");
    } catch {
      setErr("⟩ Invalid credentials. Access denied.");
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:block relative bg-midnight border-r border-cobalt/30">
        <NeuralCanvas />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-display text-5xl font-black text-acid glitch">ACCESS</div>
            <div className="font-display text-3xl text-cobalt mt-2">GRANTED?</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <form onSubmit={submit} className="glass rounded-2xl p-8 w-full max-w-md">
          <h2 className="font-display text-3xl font-bold mb-1">USER LOGIN</h2>
          <p className="font-mono text-xs text-smoke mb-6">&gt; Authenticate to continue</p>

          {err && <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-3 py-2 rounded font-mono text-xs mb-4">{err}</div>}

          <label className="font-mono text-xs text-smoke block mb-1">EMAIL</label>
          <input
            type="email" required value={email} onChange={e => setEmail(e.target.value)}
            className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm mb-4 focus:border-acid outline-none"
          />

          <label className="font-mono text-xs text-smoke block mb-1">PASSWORD</label>
          <input
            type="password" required value={password} onChange={e => setPassword(e.target.value)}
            className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm mb-6 focus:border-acid outline-none"
          />

          <button className="w-full py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition">
            ▶ AUTHENTICATE
          </button>

          <p className="font-mono text-xs text-smoke text-center mt-4">
            New operator? <Link to="/register" className="text-acid hover:underline">Register here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}