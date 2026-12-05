import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  // REMOVED: "Content-Type": "application/json" from here
  headers: { 
    "Accept": "application/json",
    "Content-Type":"application/json"
  },
});


// ==========================================
// Request Interceptor: Attach JWT Token
// ==========================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==========================================
// Response Interceptor: Handle 401 & Errors
// ==========================================
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // If token is expired or invalid (401 Unauthorized)
    if (error.response?.status === 401) {
      console.warn("🔒 Session expired or unauthorized. Redirecting to login...");
      
      // Clear all auth-related data
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      
      // Redirect to login page (only if not already there)
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    
    // Return the error response so components can handle specific error messages
    return Promise.reject(error);
  }
);

export default api;