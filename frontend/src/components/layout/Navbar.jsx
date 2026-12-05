import { Link, useNavigate } from "react-router-dom";
import { FiCpu, FiUser, FiLogOut } from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { theme, setTheme } = useTheme() || {};
  const { user, logout } = useAuth() || {};
  const navigate = useNavigate();

  const themes = ["default", "light-green", "light-blue", "light-red"];

  const handleLogout = () => {
    if (logout) logout();
    navigate("/");
  };

  const displayName = (user?.name || user?.username || "USER")
    .split(" ")[0]
    .toUpperCase();

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-cobalt/20">
      {/* LEFT SIDE: Logo + Navigation Links */}
      <div className="flex items-center gap-8">
        <Link
          to="/"
          className="flex items-center gap-2 font-display font-bold text-xl glitch shrink-0"
        >
          <FiCpu className="text-acid text-2xl" />
          <span>
            AI-<span className="text-acid">ODS</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6 font-mono text-sm">
          <Link to="/" className="hover:text-acid transition-colors">
            HOME
          </Link>
          <Link to="/about" className="hover:text-acid transition-colors">
            ABOUT
          </Link>
          <Link to="/guide" className="hover:text-acid transition-colors">
            GUIDE
          </Link>
          {user && (
            <>
              <Link to="/dashboard" className="hover:text-acid transition-colors">
                DASHBOARD
              </Link>
              <Link to="/history" className="hover:text-acid transition-colors">
                HISTORY
              </Link>
            </>
          )}
        </div>
      </div>

      {/* RIGHT SIDE: Theme Switcher + Auth Actions */}
      <div className="flex items-center gap-4">
        <select
          value={theme || "default"}
          onChange={(e) => setTheme?.(e.target.value)}
          className="glass px-3 py-1.5 rounded text-xs font-mono cursor-pointer hover:border-acid transition-colors outline-none"
        >
          {themes.map((t) => (
            <option key={t} value={t} className="bg-midnight text-ghost">
              {t.toUpperCase()}
            </option>
          ))}
        </select>

        {user ? (
          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="flex items-center gap-2 glass-accent px-4 py-1.5 rounded font-mono text-xs hover:bg-acid hover:text-midnight transition-colors"
            >
              <FiUser /> {displayName}
            </Link>
            <button
              onClick={handleLogout}
              className="glass px-3 py-1.5 rounded text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
              title="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="glass-accent px-4 py-1.5 rounded font-mono text-xs hover:bg-acid hover:text-midnight transition-colors"
          >
            LOGIN
          </Link>
        )}
      </div>
    </nav>
  );
}
