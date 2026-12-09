import { useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiLock, FiX } from "react-icons/fi";

export default function AuthGate({ children, onAction }) {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const nav = useNavigate();

  const handleClick = () => {
    if (!user) {
      setShowModal(true);
    } else {
      onAction?.();
    }
  };

  return (
    <>
      {/* Clone children and override onClick */}
      {children && typeof children === "object" && "props" in children
        ? { ...children, props: { ...children.props, onClick: handleClick } }
        : children}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-midnight/80 backdrop-blur-sm">
          <div className="glass rounded-2xl p-8 w-full max-w-md relative border border-acid/40 shadow-[0_0_40px_rgba(212,255,36,0.2)]">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-smoke hover:text-acid transition"
            >
              <FiX size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-acid/10 border border-acid/40 flex items-center justify-center">
                <FiLock className="text-acid text-2xl" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-ghost">ACCESS REQUIRED</h3>
                <p className="font-mono text-xs text-smoke">Authentication needed to continue</p>
              </div>
            </div>

            <p className="font-mono text-sm text-smoke mb-6">
              &gt; Please log in to upload files, save scans to history, and access AI features.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => nav("/login")}
                className="flex-1 py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition"
              >
                LOGIN
              </button>
              <button
                onClick={() => nav("/register")}
                className="flex-1 py-3 rounded-lg glass border border-cobalt/40 text-ghost font-display font-bold hover:border-acid transition"
              >
                REGISTER
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

AuthGate.propTypes = {
  children: PropTypes.node,
  onAction: PropTypes.func,
};