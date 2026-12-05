import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { FiClock, FiCheckCircle, FiAlertTriangle, FiSearch, FiImage, FiTrash2, FiX, FiAlertCircle } from "react-icons/fi";

export default function History() {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleting, setDeleting] = useState(null);
  
  // ✅ Custom Modal State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: null, // 'single' or 'all'
    scanId: null,
    scanData: null,
  });

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/history/");
        setScans(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Failed to fetch history:", error);
        setScans([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchHistory();
    }
  }, [user]); 

  // ✅ Open modal for single scan delete
  const openDeleteModal = (scan) => {
    setDeleteModal({
      isOpen: true,
      type: "single",
      scanId: scan.id,
      scanData: scan,
    });
  };

  // ✅ Open modal for delete all
  const openDeleteAllModal = () => {
    setDeleteModal({
      isOpen: true,
      type: "all",
      scanId: null,
      scanData: null,
    });
  };

  // ✅ Close modal
  const closeModal = () => {
    if (deleting) return; // Prevent closing while deleting
    setDeleteModal({ isOpen: false, type: null, scanId: null, scanData: null });
  };

  // ✅ Execute delete after confirmation
  const confirmDelete = async () => {
    if (deleteModal.type === "single") {
      setDeleting(deleteModal.scanId);
      try {
        await api.delete(`/history/${deleteModal.scanId}/`);
        setScans(scans.filter(scan => scan.id !== deleteModal.scanId));
        closeModal();
      } catch (error) {
        console.error("Failed to delete scan:", error);
        alert(error.response?.data?.detail || "Failed to delete scan.");
      } finally {
        setDeleting(null);
      }
    } else if (deleteModal.type === "all") {
      setDeleting("all");
      try {
        await api.delete("/history/all/");
        setScans([]);
        closeModal();
      } catch (error) {
        console.error("Failed to delete all scans:", error);
        alert(error.response?.data?.detail || "Failed to delete scans.");
      } finally {
        setDeleting(null);
      }
    }
  };

  const filteredScans = (scans || []).filter((scan) =>
    scan.input_mode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scan.detected_objects?.some(obj => obj.label.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="font-mono text-acid text-xl">⟩ LOADING SCAN HISTORY...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 md:px-10 py-10 max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs text-smoke mb-1">&gt; DETECTION LOGS</div>
          <h1 className="font-display text-4xl md:text-5xl font-black text-white">
            SCAN <span className="text-acid">HISTORY</span>
          </h1>
          <p className="font-mono text-sm text-smoke mt-2">
            Total: <span className="text-acid">{scans.length}</span> scans recorded
          </p>
        </div>

        {scans.length > 0 && (
          <button
            onClick={openDeleteAllModal}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 font-mono text-sm hover:bg-red-500/20 transition group"
          >
            <FiTrash2 className="group-hover:animate-pulse" /> CLEAR ALL
          </button>
        )}
      </div>

      <div className="glass rounded-xl p-4 mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt text-xl" />
          <input
            type="text"
            placeholder="Search by mode (e.g., upload) or object label (e.g., person)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-midnight/60 border border-cobalt/40 rounded-lg pl-12 pr-4 py-3 font-mono text-sm focus:border-acid outline-none"
          />
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        {filteredScans.length > 0 ? (
          <div className="divide-y divide-cobalt/20">
            {filteredScans.map((scan) => (
              <div key={scan.id} className="p-6 hover:bg-midnight/40 transition-colors relative">
                
                {/* Delete Button (Top Right) */}
                <button
                  onClick={() => openDeleteModal(scan)}
                  disabled={deleting === scan.id}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:scale-110 transition-all disabled:opacity-50"
                  title="Delete this scan"
                >
                  <FiTrash2 />
                </button>

                <div className="flex flex-col lg:flex-row gap-6 pr-12">
                  <div className="w-full lg:w-48 h-32 bg-midnight/60 rounded-lg border border-cobalt/30 flex items-center justify-center overflow-hidden shrink-0">
                    {scan.image_url ? (
                      <img 
                        src={scan.image_url} 
                        alt={`Scan ${scan.id}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="hidden flex-col items-center text-smoke text-xs">
                      <FiImage className="text-2xl mb-1" />
                      <span>No Image</span>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="font-display text-lg text-white">Scan #{scan.id}</div>
                        <div className="font-mono text-xs text-smoke flex items-center gap-2 mt-1">
                          <FiClock className="text-cobalt" />
                          {new Date(scan.created_at).toLocaleString()}
                          <span className="text-cobalt/40">•</span>
                          Mode: <span className="text-acid">{scan.input_mode?.toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-mono text-sm text-terminal font-bold">{scan.object_count || 0} Objects</div>
                          <div className="font-mono text-xs text-smoke">DETECTED</div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-acid/10 border border-acid/30 flex items-center justify-center text-acid">
                          <FiCheckCircle />
                        </div>
                      </div>
                    </div>

                    {scan.detected_objects && scan.detected_objects.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-cobalt/20">
                        {scan.detected_objects.map((obj, idx) => (
                          <div key={idx} className="flex items-center justify-between font-mono text-xs bg-midnight/60 rounded px-3 py-2 border-l-2 border-acid">
                            <span className="text-ghost">&gt; {obj.label}</span>
                            <span className="text-terminal font-bold">{obj.confidence}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="pt-4 border-t border-cobalt/20 font-mono text-xs text-smoke text-center">
                        No objects detected in this scan.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FiAlertTriangle className="text-5xl text-cobalt mx-auto mb-4" />
            <h3 className="font-display text-xl text-white mb-2">NO SCANS FOUND</h3>
            <p className="font-mono text-sm text-smoke">
              {searchTerm ? `No results matching "${searchTerm}"` : "You haven't performed any scans yet."}
            </p>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {/* ========================================== */}
      {deleteModal.isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fadeIn"
          style={{
            background: "rgba(5, 8, 15, 0.85)",
            backdropFilter: "blur(8px)",
          }}
          onClick={closeModal}
        >
          <div 
            className="relative w-full max-w-md glass rounded-2xl border-2 border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.3)] animate-slideUp overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated Danger Stripes at Top */}
            <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-red-400 to-red-500 animate-pulse" />
            
            {/* Close Button */}
            <button
              onClick={closeModal}
              disabled={!!deleting}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-red-500/20 text-smoke hover:text-red-400 transition disabled:opacity-50 z-10"
            >
              <FiX className="text-xl" />
            </button>

            {/* Content */}
            <div className="p-8">
              {/* Warning Icon with Pulse */}
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/30 rounded-full blur-xl animate-pulse" />
                  <div className="relative w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500/50 flex items-center justify-center">
                    <FiAlertCircle className="text-4xl text-red-400" />
                  </div>
                </div>
              </div>

              {/* Title */}
              <h3 className="font-display text-2xl font-black text-center text-white mb-2">
                {deleteModal.type === "all" ? (
                  <>
                    PURGE <span className="text-red-400">ALL DATA</span>?
                  </>
                ) : (
                  <>
                    DELETE <span className="text-red-400">SCAN #{deleteModal.scanId}</span>?
                  </>
                )}
              </h3>

              {/* Description */}
              <p className="font-mono text-sm text-center text-smoke mb-6 leading-relaxed">
                {deleteModal.type === "all" ? (
                  <>
                    ⟩ This action will permanently erase <span className="text-acid font-bold">{scans.length} scans</span> and their associated image files.
                    <br />
                    <span className="text-red-400">This cannot be undone.</span>
                  </>
                ) : (
                  <>
                    ⟩ This will permanently remove Scan #{deleteModal.scanId} and its image file.
                    <br />
                    <span className="text-red-400">This action is irreversible.</span>
                  </>
                )}
              </p>

              {/* Preview Card (Only for single delete) */}
              {deleteModal.type === "single" && deleteModal.scanData && (
                <div className="bg-midnight/60 border border-cobalt/30 rounded-lg p-4 mb-6">
                  <div className="font-mono text-xs text-smoke mb-2">&gt; SCAN PREVIEW</div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {deleteModal.scanData.image_url ? (
                        <img 
                          src={deleteModal.scanData.image_url} 
                          alt="preview"
                          className="w-12 h-12 rounded object-cover border border-cobalt/40"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded bg-cobalt/10 border border-cobalt/40 flex items-center justify-center">
                          <FiImage className="text-cobalt" />
                        </div>
                      )}
                      <div>
                        <div className="font-mono text-xs text-white">
                          Mode: <span className="text-acid">{deleteModal.scanData.input_mode?.toUpperCase()}</span>
                        </div>
                        <div className="font-mono text-xs text-smoke">
                          {deleteModal.scanData.object_count || 0} objects detected
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-[10px] text-smoke">
                      {new Date(deleteModal.scanData.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={closeModal}
                  disabled={!!deleting}
                  className="flex-1 py-3 rounded-lg glass font-mono text-sm hover:border-acid transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <FiX /> CANCEL
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={!!deleting}
                  className="flex-1 py-3 rounded-lg bg-red-500 text-white font-display font-bold hover:bg-red-600 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {deleting ? (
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

              {/* Footer Warning */}
              <div className="mt-5 pt-4 border-t border-cobalt/20">
                <p className="font-mono text-[10px] text-smoke text-center">
                  ⟩ Press <span className="text-acid">ESC</span> or click outside to cancel
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}