import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { FiMail, FiPhone, FiUser, FiLogOut, FiEdit, FiSave, FiX, FiCamera } from "react-icons/fi";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Form state
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    profile_picture: null,
  });

  const fileInputRef = useRef(null);

  // Calculate usage
  const freeScans = user?.free_scans_used || 0;
  const totalFree = 5;
  const pct = Math.min(100, (freeScans / totalFree) * 100);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError("Image size must be less than 5MB.");
        return;
      }
      setFormData({ ...formData, profile_picture: file });
      setError("");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Use FormData for file uploads
      const data = new FormData();
      data.append("name", formData.name);
      data.append("phone", formData.phone);
      if (formData.profile_picture) {
        data.append("profile_picture", formData.profile_picture);
      }

      const response = await api.put("/users/profile/update/", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Update global auth context with new user data
      setUser(response.data.user);
      setIsEditing(false);
      setSuccess("Profile updated successfully!");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Profile update error:", err);
      setError(err.response?.data?.detail || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      phone: user?.phone || "",
      profile_picture: null,
    });
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  // Image preview URL
  const avatarUrl = formData.profile_picture 
    ? URL.createObjectURL(formData.profile_picture) 
    : (user?.profile_picture || null);

  return (
    <div className="min-h-screen px-6 md:px-10 py-10 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-display text-4xl font-black">
          OPERATOR <span className="text-acid">PROFILE</span>
        </h1>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="glass px-4 py-2 rounded-lg font-mono text-sm hover:border-acid transition flex items-center gap-2 text-acid"
          >
            <FiEdit /> EDIT PROFILE
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 px-4 py-3 rounded font-mono text-sm mb-6">
          ⟩ {error}
        </div>
      )}

      {success && (
        <div className="bg-acid/10 border border-acid/40 text-acid px-4 py-3 rounded font-mono text-sm mb-6">
          ⟩ {success}
        </div>
      )}

      <div className="glass rounded-2xl p-8 mb-6">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
          {/* Avatar Section */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-midnight/60 border-2 border-cobalt/40 flex items-center justify-center overflow-hidden">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error("Failed to load image:", avatarUrl);
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <span className="font-display text-4xl font-black text-acid">
                  {formData.name?.[0]?.toUpperCase() || "O"}
                </span>
              )}
            </div>
            
            {isEditing && (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-midnight/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <FiCamera className="text-2xl text-acid" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </>
            )}
          </div>

          {/* User Info Section */}
          <div className="flex-1 w-full text-center md:text-left">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="font-mono text-xs text-smoke block mb-1">NAME</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm focus:border-acid outline-none"
                  />
                </div>
                <div>
                  <label className="font-mono text-xs text-smoke block mb-1">PHONE (Optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1234567890"
                    className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm focus:border-acid outline-none"
                  />
                </div>
              </div>
            ) : (
              <div>
                <div className="font-display text-2xl font-bold text-white">{user?.name || "Operator"}</div>
                <div className="font-mono text-xs text-smoke mt-1">TIER: <span className="text-acid">FREE</span></div>
                <div className="font-mono text-xs text-smoke">JOINED: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</div>
              </div>
            )}
          </div>
        </div>

        {/* Read-Only Info Grid (Only show when not editing) */}
        {!isEditing && (
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { icon: <FiUser />, label: "Name", value: user?.name || "—" },
              { icon: <FiMail />, label: "Email", value: user?.email || "—" },
              { icon: <FiPhone />, label: "Phone", value: user?.phone || "Not provided" },
            ].map((f) => (
              <div key={f.label} className="bg-midnight/40 border border-cobalt/20 rounded-lg p-4 flex items-center gap-3">
                <div className="text-acid text-xl">{f.icon}</div>
                <div>
                  <div className="font-mono text-xs text-smoke">{f.label}</div>
                  <div className="font-mono text-sm text-white">{f.value}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Actions */}
        {isEditing && (
          <div className="flex gap-3 mt-6 pt-6 border-t border-cobalt/20">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-acid text-midnight py-3 rounded-lg font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "⟳ SAVING..." : <><FiSave /> SAVE CHANGES</>}
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 glass py-3 rounded-lg font-mono text-sm hover:border-red-500/40 hover:text-red-400 transition flex items-center justify-center gap-2"
            >
              <FiX /> CANCEL
            </button>
          </div>
        )}
      </div>

      {/* Usage Meter */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-display text-lg text-white">USAGE METER</h3>
          <span className="font-mono text-xs text-acid">{freeScans}/{totalFree} FREE SCANS</span>
        </div>
        <div className="h-3 bg-midnight/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cobalt to-acid transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="font-mono text-xs text-smoke mt-3">⟩ Upgrade to PRO for unlimited scans and API access.</p>
      </div>

      {/* Logout Button */}
      {!isEditing && (
        <button
          onClick={logout}
          className="w-full bg-red-500/10 border border-red-500/40 text-red-400 py-3 rounded-lg font-mono text-sm hover:bg-red-500/20 transition flex items-center justify-center gap-2"
        >
          <FiLogOut /> LOGOUT
        </button>
      )}
    </div>
  );
}