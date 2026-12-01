import { createContext, useContext, useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import api from "../services/api";

const AuthContext = createContext({
  user: null,
  token: null,
  loading: false,
  login: async () => {},
  logout: () => {},
  setUser: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchUser = async () => {
      if (!token || user) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const res = await api.get("/users/me/");
        if (isMounted) setUser(res.data);
      } catch (error) {
        console.error("Auth fetch failed:", error);
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUser();

    return () => {
      isMounted = false;
    };
  }, [token, user, logout]);

  const login = async (email, password) => {
    const res = await api.post("/users/login/", { email, password });
    localStorage.setItem("access_token", res.data.access);
    if (res.data.refresh) {
      localStorage.setItem("refresh_token", res.data.refresh);
    }
    setToken(res.data.access);
    if (res.data.user) {
      setUser(res.data.user);
    }
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
