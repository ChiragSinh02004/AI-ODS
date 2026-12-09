import { useState, useEffect } from "react";
import { FiCheck, FiX } from "react-icons/fi";

export default function PasswordStrength({ password }) {
  const [strength, setStrength] = useState({
    score: 0,
    label: "",
    color: "",
    checks: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    },
  });

  useEffect(() => {
    if (!password) {
      setStrength({
        score: 0,
        label: "",
        color: "",
        checks: {
          length: false,
          uppercase: false,
          lowercase: false,
          number: false,
          special: false,
        },
      });
      return;
    }

    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;

    let label, color;
    if (score <= 2) {
      label = "WEAK";
      color = "text-red-400";
    } else if (score <= 3) {
      label = "FAIR";
      color = "text-yellow-400";
    } else if (score === 4) {
      label = "GOOD";
      color = "text-cobalt";
    } else {
      label = "STRONG";
      color = "text-acid";
    }

    setStrength({ score, label, color, checks });
  }, [password]);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      {/* Strength Bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-midnight/60 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              strength.score <= 2
                ? "bg-red-400"
                : strength.score <= 3
                ? "bg-yellow-400"
                : strength.score === 4
                ? "bg-cobalt"
                : "bg-acid"
            }`}
            style={{ width: `${(strength.score / 5) * 100}%` }}
          />
        </div>
        <span className={`font-mono text-xs ${strength.color}`}>
          {strength.label}
        </span>
      </div>

      {/* Requirements Checklist */}
      <div className="grid grid-cols-2 gap-1">
        {[
          { key: "length", label: "8+ characters" },
          { key: "uppercase", label: "Uppercase letter" },
          { key: "lowercase", label: "Lowercase letter" },
          { key: "number", label: "Number" },
          { key: "special", label: "Special character" },
        ].map((req) => (
          <div
            key={req.key}
            className={`flex items-center gap-1 font-mono text-[10px] ${
              strength.checks[req.key] ? "text-acid" : "text-smoke"
            }`}
          >
            {strength.checks[req.key] ? (
              <FiCheck className="text-acid" />
            ) : (
              <FiX className="text-smoke" />
            )}
            {req.label}
          </div>
        ))}
      </div>
    </div>
  );
}