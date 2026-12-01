import { useState, useRef, useEffect } from "react";
import {
  FiUpload, FiLink, FiCamera, FiType, FiImage,
  FiX, FiPlay, FiPause, FiRefreshCw, FiAlertTriangle
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function ScanZone() {
  const [mode, setMode] = useState("upload");
  const [preview, setPreview] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [aiInfo, setAiInfo] = useState(null);
  const [error, setError] = useState("");


  // Camera refs and state
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const { user } = useAuth();
  const nav = useNavigate();

  const modes = [
    { id: "upload", icon: <FiUpload />, label: "UPLOAD" },
    { id: "url", icon: <FiLink />, label: "URL" },
    { id: "camera", icon: <FiCamera />, label: "CAMERA" },
    { id: "t2i", icon: <FiType />, label: "TEXT→IMG" },
    { id: "i2t", icon: <FiImage />, label: "IMG→TEXT" },
  ];

  // --- HELPER FUNCTIONS ---
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const requireLogin = (action) => {
    if (!user) {
      setError("⚠️ ACCESS DENIED: Please login or register to use this feature.");
      setTimeout(() => nav("/login"), 1500);
      return;
    }
    action();
  };

  const startCamera = () => {
    requireLogin(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: 1280, height: 720 }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
          setError("");
        }
      } catch (err) {
        setError("Camera access denied. Please allow permissions in your browser.");
        console.error("Camera error:", err);
      }
    });
  };

  const handleFileSelect = (e) => {
    requireLogin(() => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreview(ev.target.result);
        setError("");
        setResults(null);
        setAiInfo(null);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUrlLoad = () => {
    requireLogin(() => {
      if (!imageUrl.trim()) {
        setError("Please enter a valid image URL.");
        return;
      }
      setPreview(imageUrl.trim());
      setError("");
      setResults(null);
      setAiInfo(null);
    });
  };

  const analyzeImage = async () => {
    if (!user) {
      nav("/login");
      return;
    }
    if (!preview && mode !== "camera") {
      setError("Please provide an image first.");
      return;
    }
    setIsAnalyzing(true);
    setError("");
    setResults(null);
    setAiInfo(null);
  // Reset scanId on new analysis

    try {
      let imageData = preview;
      if (mode === "camera" && videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);
        imageData = canvas.toDataURL("image/jpeg", 0.9);
      }

      const formData = new FormData();
      formData.append("image", imageData);
      formData.append("mode", mode);
      formData.append("source", mode === "url" ? imageUrl : "direct");

      const res = await api.post("/detection/analyze/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResults(res.data.detections || []);
      
      // Save the scanId returned from the backend
      if (res.data.scan_id) {
        await fetchVisionAnalysis(res.data.scan_id);
      }
      
    } catch (err) {
      console.error("Analysis Error:", err);
      const errorMsg = err.response?.data?.detail || "Check backend terminal for errors.";
      setError(`Analysis failed: ${errorMsg}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // NEW: Vision AI analysis (sends the actual image to Groq)
  const fetchVisionAnalysis = async (currentScanId) => {
    try {
      const res = await api.post("/detection/vision/", { scan_id: currentScanId });
      setAiInfo(res.data);
    } catch (err) {
      console.error("Vision Error:", err);
      // Fallback to label-based info if vision fails
      if (results && results.length > 0) {
        try {
          const topLabel = results[0].label;
          const res2 = await api.get(`/detection/info/?label=${encodeURIComponent(topLabel)}`);
          setAiInfo(res2.data);
        } catch {
          setAiInfo({
            label: "ANALYSIS",
            summary: "AI vision service unavailable. Object detection completed successfully.",
            source: "offline"
          });
        }
      } else {
        setAiInfo({
          label: "ANALYSIS",
          summary: "AI vision service unavailable.",
          source: "offline"
        });
      }
    }
  };

  const resetAll = () => {
    setPreview(null);
    setImageUrl("");
    setResults(null);
    setAiInfo(null);
    setError("");
    stopCamera();
  };

  // --- JSX RENDER ---
  return (
    <div className="glass rounded-2xl p-6 md:p-8 max-w-7xl mx-auto">
      {/* Mode Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap border-b border-cobalt/20 pb-4">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id);
              resetAll();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs transition-all ${
              mode === m.id
                ? "bg-acid text-midnight shadow-[0_0_12px_#D4FF24]"
                : "glass hover:border-acid text-smoke hover:text-ghost"
            }`}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT: Input Area */}
        <div className="lg:col-span-2">
          <div className="relative min-h-[400px] flex items-center justify-center rounded-xl overflow-hidden border border-cobalt/40 bg-midnight/60 p-4">

            {/* 1. UPLOAD MODE */}
            {mode === "upload" && (
              <>
                {preview ? (
                  <div className="relative max-w-full max-h-[60vh]">
                    <img src={preview} alt="preview" className="max-w-full max-h-[60vh] w-auto h-auto object-contain rounded-lg shadow-lg" />
                    {results && results.length > 0 && (
                      <div className="absolute inset-0 pointer-events-none z-20">
                        {results.map((d, i) => {
                          const x1 = d.bbox[0] * 100;
                          const y1 = d.bbox[1] * 100;
                          const width = (d.bbox[2] - d.bbox[0]) * 100;
                          const height = (d.bbox[3] - d.bbox[1]) * 100;
                          return (
                            <div
                              key={i}
                              className="absolute border-2 border-acid shadow-[0_0_10px_#D4FF24]"
                              style={{ left: `${x1}%`, top: `${y1}%`, width: `${width}%`, height: `${height}%` }}
                            >
                              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-acid"></div>
                              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-acid"></div>
                              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-acid"></div>
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-acid"></div>
                              <div className="absolute -top-6 left-0 bg-acid text-midnight px-2 py-0.5 text-[10px] font-mono font-bold rounded-sm whitespace-nowrap">
                                {d.label.toUpperCase()} {d.confidence}%
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    onClick={() => requireLogin(() => fileRef.current?.click())}
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-cobalt/5 transition m-4"
                  >
                    <FiUpload className="text-5xl text-cobalt mb-3" />
                    <p className="font-mono text-smoke">Click to upload image</p>
                    <p className="font-mono text-xs text-smoke/60 mt-1">Requires Login</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              </>
            )}

            {/* 2. URL MODE */}
            {mode === "url" && (
              <>
                {preview ? (
                  <div className="relative max-w-full max-h-[60vh]">
                    <img src={preview} alt="preview" className="max-w-full max-h-[60vh] w-auto h-auto object-contain rounded-lg shadow-lg" />
                    {results && results.length > 0 && (
                      <div className="absolute inset-0 pointer-events-none z-20">
                        {results.map((d, i) => {
                          const x1 = d.bbox[0] * 100;
                          const y1 = d.bbox[1] * 100;
                          const width = (d.bbox[2] - d.bbox[0]) * 100;
                          const height = (d.bbox[3] - d.bbox[1]) * 100;
                          return (
                            <div
                              key={i}
                              className="absolute border-2 border-acid shadow-[0_0_10px_#D4FF24]"
                              style={{ left: `${x1}%`, top: `${y1}%`, width: `${width}%`, height: `${height}%` }}
                            >
                              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-acid"></div>
                              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-acid"></div>
                              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-acid"></div>
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-acid"></div>
                              <div className="absolute -top-6 left-0 bg-acid text-midnight px-2 py-0.5 text-[10px] font-mono font-bold rounded-sm whitespace-nowrap">
                                {d.label.toUpperCase()} {d.confidence}%
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                    <FiLink className="text-5xl text-cobalt mb-3" />
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Paste image URL here..."
                      className="w-full max-w-md bg-midnight/80 border border-cobalt/40 rounded-lg px-4 py-3 font-mono text-sm text-ghost placeholder-smoke/50 focus:border-acid outline-none"
                    />
                    <button
                      onClick={handleUrlLoad}
                      className="mt-3 px-6 py-2 rounded-lg bg-cobalt/20 border border-cobalt/40 text-ghost font-mono text-xs hover:border-acid transition"
                    >
                      LOAD IMAGE
                    </button>
                  </div>
                )}
              </>
            )}

            {/* 3. CAMERA MODE */}
            {mode === "camera" && (
              <div className="relative max-w-full max-h-[60vh]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`max-w-full max-h-[60vh] w-auto h-auto object-contain rounded-lg shadow-lg ${!cameraActive ? "hidden" : ""}`}
                />
                <canvas ref={canvasRef} className="hidden" />
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-midnight/40 rounded-lg">
                    <FiCamera className="text-5xl text-cobalt mb-3" />
                    <button
                      onClick={startCamera}
                      className="px-6 py-3 rounded-lg bg-acid text-midnight font-display font-bold hover:shadow-[0_0_20px_#D4FF24] transition flex items-center gap-2"
                    >
                      <FiPlay /> ACTIVATE CAMERA
                    </button>
                  </div>
                )}
                {cameraActive && (
                  <button
                    onClick={stopCamera}
                    className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/40 text-red-400 font-mono text-xs hover:bg-red-500/30 transition flex items-center gap-1 z-30"
                  >
                    <FiPause /> STOP
                  </button>
                )}
              </div>
            )}

            {/* 4. TEXT TO IMAGE MODE */}
            {mode === "t2i" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center m-4">
                <FiType className="text-5xl text-cobalt mb-3" />
                <h3 className="font-display text-xl text-ghost mb-2">TEXT TO IMAGE</h3>
                <p className="font-mono text-xs text-smoke max-w-md">
                  This feature requires an external AI API key (DALL-E / Stable Diffusion).
                  <br />Please use Upload or Camera mode for YOLO detection.
                </p>
              </div>
            )}

            {/* 5. IMAGE TO TEXT MODE */}
            {mode === "i2t" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center m-4">
                <FiImage className="text-5xl text-cobalt mb-3" />
                <h3 className="font-display text-xl text-ghost mb-2">IMAGE TO TEXT</h3>
                <p className="font-mono text-xs text-smoke max-w-md">
                  This feature requires an external Vision API (OpenAI Vision / Google Vision).
                  <br />Please use Upload or Camera mode for YOLO detection.
                </p>
              </div>
            )}

            {/* Scan Line Overlay */}
            {preview && mode !== "camera" && (
              <div className="absolute inset-x-4 top-4 bottom-4 h-0.5 bg-acid/60 animate-scan shadow-[0_0_12px_#D4FF24] pointer-events-none z-10" />
            )}

            {/* Corner Brackets */}
            {preview && mode !== "camera" && (
              <>
                <span className="absolute top-6 left-6 text-acid font-mono text-lg z-10">[</span>
                <span className="absolute top-6 right-6 text-acid font-mono text-lg z-10">]</span>
                <span className="absolute bottom-6 left-6 text-acid font-mono text-lg z-10">[</span>
                <span className="absolute bottom-6 right-6 text-acid font-mono text-lg z-10">]</span>
              </>
            )}

            {/* Error Overlay */}
            {error && (
              <div className="absolute top-3 left-3 right-3 bg-red-500/20 border border-red-500/40 rounded-lg px-3 py-2 font-mono text-xs text-red-400 flex items-center gap-2 z-50 backdrop-blur-sm">
                <FiAlertTriangle /> {error}
                <button onClick={() => setError("")} className="ml-auto">
                  <FiX />
                </button>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={analyzeImage}
              disabled={isAnalyzing || (!preview && mode !== "camera")}
              className="flex-1 py-3 rounded-lg bg-acid text-midnight font-display font-bold tracking-wider hover:shadow-[0_0_20px_#D4FF24] transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <FiRefreshCw className="animate-spin" /> ANALYZING...
                </>
              ) : (
                <>
                  <FiPlay /> ANALYZE
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: Results Panel */}
        <div className="space-y-4">
          {/* Detection Results */}
          <div className="glass rounded-xl p-5 border border-cobalt/20">
            <h3 className="font-display text-sm text-acid mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-acid animate-pulse" /> DETECTION RESULTS
            </h3>
            {results && results.length > 0 ? (
              <div className="space-y-2">
                {results.map((d, i) => (
                  <div key={i} className="flex items-center justify-between font-mono text-xs bg-midnight/40 rounded px-3 py-2 border-l-2 border-acid">
                    <span className="text-ghost">&gt; {d.label}</span>
                    <span className="text-terminal font-bold">{d.confidence}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs text-smoke text-center py-4">No detections yet. Analyze an image to see results.</p>
            )}
          </div>

          {/* AI Information */}
          <div className="glass rounded-xl p-5 border border-cobalt/20">
            <h3 className="font-display text-sm text-acid mb-3">AI INFORMATION</h3>
            {aiInfo ? (
              <div>
                <div className="font-mono text-xs text-acid mb-2">&gt; {aiInfo.label?.toUpperCase()}</div>
                <p className="font-mono text-xs text-ghost leading-relaxed whitespace-pre-line">
                  {aiInfo.summary}
                </p>
                <div className="mt-3 font-mono text-[10px] text-smoke">Source: {aiInfo.source}</div>
              </div>
            ) : (
              <p className="font-mono text-xs text-smoke text-center py-4">
                {isAnalyzing ? "⟩ AI is analyzing the image..." : "AI info will appear after detection."}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}