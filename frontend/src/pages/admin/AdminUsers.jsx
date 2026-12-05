import { useState, useEffect } from "react";
import api from "../../services/api";
import { 
  FiSearch, FiEdit2, FiTrash2, FiX, FiSave, FiUsers, 
  FiMail, FiPhone, FiCalendar, FiAlertCircle 
} from "react-icons/fi";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    is_active: true,
    free_scans_used: 0,
  });

  // ✅ Custom Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, user: null });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/users/admin/users/");
        setUsers(response.data?.users || []);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      phone: user.phone || "",
      is_active: user.is_active,
      free_scans_used: user.free_scans_used,
    });
  };

  const handleSave = async () => {
    try {
      await api.put(`/users/admin/users/${editingUser.id}/`, editForm);
      setEditingUser(null);
      
      const response = await api.get("/users/admin/users/");
      setUsers(response.data?.users || []);
    } catch (error) {
      console.error("Failed to update user:", error);
      alert(error.response?.data?.detail || "Failed to update user. Please try again.");
    }
  };

  // ✅ Modal Handlers
  const openDeleteModal = (user) => {
    setDeleteModal({ isOpen: true, user });
  };

  const closeDeleteModal = () => {
    if (isDeleting) return; // Prevent closing while API call is in progress
    setDeleteModal({ isOpen: false, user: null });
  };

  const confirmDelete = async () => {
    if (!deleteModal.user) return;
    setIsDeleting(true);
    try {
      await api.delete(`/users/admin/users/${deleteModal.user.id}/`);
      
      // Re-fetch to get updated list
      const response = await api.get("/users/admin/users/");
      setUsers(response.data?.users || []);
      closeDeleteModal();
    } catch (error) {
      console.error("Failed to delete user:", error);
      alert(error.response?.data?.detail || "Failed to delete user. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = (users || []).filter(
    (user) =>
      (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.phone && user.phone.includes(searchTerm))
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-mono text-acid text-xl">⟩ LOADING USER DATABASE...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 md:px-10 py-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="font-mono text-xs text-smoke mb-1">&gt; USER MANAGEMENT</div>
        <h1 className="font-display text-4xl md:text-5xl font-black text-white">
          ALL <span className="text-acid">OPERATORS</span>
        </h1>
        <p className="font-mono text-sm text-smoke mt-2">
          Total: <span className="text-acid">{users.length}</span> users registered in the system
        </p>
      </div>

      {/* Search Bar */}
      <div className="glass rounded-xl p-4 mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt text-xl" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-midnight/60 border border-cobalt/40 rounded-lg pl-12 pr-4 py-3 font-mono text-sm focus:border-acid outline-none"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-midnight/60 border-b border-cobalt/30">
              <tr>
                <th className="text-left px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">User</th>
                <th className="text-left px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">Contact</th>
                <th className="text-left px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">Scans</th>
                <th className="text-left px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">Joined</th>
                <th className="text-right px-6 py-4 font-mono text-xs text-smoke uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cobalt/20">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-midnight/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-acid to-cobalt flex items-center justify-center font-display font-bold text-midnight">
                        {user.name?.[0]?.toUpperCase() || "U"}
                      </div>
                      <div>
                        <div className="font-mono text-sm text-white">{user.name}</div>
                        <div className="font-mono text-xs text-smoke">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-xs text-smoke space-y-1">
                      <div className="flex items-center gap-2">
                        <FiMail className="text-cobalt" />
                        {user.email}
                      </div>
                      {user.phone && (
                        <div className="flex items-center gap-2">
                          <FiPhone className="text-cobalt" />
                          {user.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded text-xs font-mono ${
                          user.is_active
                            ? "bg-acid/10 text-acid border border-acid/30"
                            : "bg-red-500/10 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {user.is_active ? "ACTIVE" : "INACTIVE"}
                      </span>
                      {user.is_staff && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-cobalt/10 text-cobalt border border-cobalt/30">
                          ADMIN
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-sm text-white">
                      {user.free_scans_used} <span className="text-smoke text-xs">/ 5</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-xs text-smoke flex items-center gap-1">
                      <FiCalendar className="text-cobalt" />
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 rounded-lg bg-cobalt/10 border border-cobalt/30 text-cobalt hover:bg-cobalt/20 transition-colors"
                        title="Edit User"
                      >
                        <FiEdit2 />
                      </button>
                      {/* ✅ Updated to open custom modal */}
                      <button
                        onClick={() => openDeleteModal(user)}
                        className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:scale-105 transition-all"
                        title="Delete User"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12 font-mono text-smoke">
            <FiUsers className="text-4xl text-cobalt mx-auto mb-3" />
            <p>No users found matching "{searchTerm}"</p>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* EDIT MODAL (Unchanged) */}
      {/* ========================================== */}
      {editingUser && (
        <div className="fixed inset-0 bg-midnight/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-8 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-2xl font-bold text-white">EDIT OPERATOR</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-2 rounded-lg hover:bg-midnight/60 transition-colors text-smoke"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="font-mono text-xs text-smoke block mb-1">NAME</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm focus:border-acid outline-none"
                />
              </div>

              <div>
                <label className="font-mono text-xs text-smoke block mb-1">PHONE</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="+1234567890"
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm focus:border-acid outline-none"
                />
              </div>

              <div>
                <label className="font-mono text-xs text-smoke block mb-1">FREE SCANS USED</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={editForm.free_scans_used}
                  onChange={(e) => setEditForm({ ...editForm, free_scans_used: parseInt(e.target.value) || 0 })}
                  className="w-full bg-midnight/60 border border-cobalt/40 rounded px-3 py-2 font-mono text-sm focus:border-acid outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                  className="w-4 h-4 accent-acid"
                />
                <label htmlFor="is_active" className="font-mono text-sm text-white cursor-pointer">
                  Account is active
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={handleSave}
                className="flex-1 bg-acid text-midnight py-3 rounded-lg font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition flex items-center justify-center gap-2"
              >
                <FiSave /> SAVE CHANGES
              </button>
              <button
                onClick={() => setEditingUser(null)}
                className="flex-1 glass py-3 rounded-lg font-mono text-sm hover:border-red-500/40 hover:text-red-400 transition flex items-center justify-center gap-2"
              >
                <FiX /> CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ANIMATED DELETE CONFIRMATION MODAL */}
      {/* ========================================== */}
      {deleteModal.isOpen && deleteModal.user && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fadeIn"
          style={{ background: "rgba(5, 8, 15, 0.85)", backdropFilter: "blur(8px)" }}
          onClick={closeDeleteModal}
        >
          <div 
            className="relative w-full max-w-md glass rounded-2xl border-2 border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.3)] animate-slideUp overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated Danger Stripes at Top */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-red-400 to-red-500 animate-pulse" />
            
            <button
              onClick={closeDeleteModal}
              disabled={isDeleting}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-red-500/20 text-smoke hover:text-red-400 transition disabled:opacity-50 z-10"
            >
              <FiX className="text-xl" />
            </button>

            <div className="p-8">
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/30 rounded-full blur-xl animate-pulse" />
                  <div className="relative w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500/50 flex items-center justify-center">
                    <FiAlertCircle className="text-4xl text-red-400" />
                  </div>
                </div>
              </div>

              <h3 className="font-display text-2xl font-black text-center text-white mb-2">
                DELETE <span className="text-red-400">OPERATOR</span>?
              </h3>

              <p className="font-mono text-sm text-center text-smoke mb-6 leading-relaxed">
                ⟩ This will permanently remove this user and all their scan history from the system.
                <br />
                <span className="text-red-400">This action is irreversible.</span>
              </p>

              {/* User Preview Card */}
              <div className="bg-midnight/60 border border-cobalt/30 rounded-lg p-4 mb-6">
                <div className="font-mono text-xs text-smoke mb-2">&gt; TARGET USER</div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-acid to-cobalt flex items-center justify-center text-midnight font-display text-lg font-bold">
                    {deleteModal.user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <div className="font-mono text-xs text-white">{deleteModal.user.name || "Unknown"}</div>
                    <div className="font-mono text-[10px] text-smoke">{deleteModal.user.email}</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 py-3 rounded-lg glass font-mono text-sm hover:border-acid transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <FiX /> CANCEL
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex-1 py-3 rounded-lg bg-red-500 text-white font-display font-bold hover:bg-red-600 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      DELETING...
                    </>
                  ) : (
                    <>
                      <FiTrash2 /> CONFIRM DELETE
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}