import { createContext, useContext, useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { 
  login as apiLogin, 
  verifyAndRegister, 
  sendRegistrationOTP,
  sendForgotPasswordOTP,
  resetPassword,
  getCurrentUser 
} from "../services/auth";

const AuthContext = createContext({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  sendRegistrationOTP: async () => {},
  sendForgotPasswordOTP: async () => {},
  resetPassword: async () => {},
  logout: () => {},
  setUser: () => {}, // ✅ Added setUser to default context
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [loading, setLoading] = useState(true);

  // ==========================================
  // LOGOUT: Clear all auth data
  // ==========================================
  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // ==========================================
  // INITIAL LOAD: Fetch user if token exists
  // ==========================================
  useEffect(() => {
    let isMounted = true;

    const fetchUser = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const userData = await getCurrentUser();
        if (isMounted) {
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
        }
      } catch (error) {
        console.error("Auth fetch failed (token likely expired):", error);
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUser();

    return () => {
      isMounted = false;
    };
  }, [token, logout]);

  // ==========================================
  // LOGIN: Email + Password
  // ==========================================
  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    
    localStorage.setItem("access_token", res.access);
    if (res.refresh) {
      localStorage.setItem("refresh_token", res.refresh);
    }
    if (res.user) {
      localStorage.setItem("user", JSON.stringify(res.user));
      setUser(res.user);
    }
    setToken(res.access);
    
    return res;
  };

  // ==========================================
  // REGISTER: Verify OTP & Create Account
  // ==========================================
  const register = async (email, otp, name, password, phone = "") => {
    const res = await verifyAndRegister(email, otp, name, password, phone);
    
    localStorage.setItem("access_token", res.access);
    if (res.refresh) {
      localStorage.setItem("refresh_token", res.refresh);
    }
    if (res.user) {
      localStorage.setItem("user", JSON.stringify(res.user));
      setUser(res.user);
    }
    setToken(res.access);
    
    return res;
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        loading, 
        login, 
        register, 
        sendRegistrationOTP, 
        sendForgotPasswordOTP, 
        resetPassword, 
        logout,
        setUser // ✅ Exposed setUser to all components
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);