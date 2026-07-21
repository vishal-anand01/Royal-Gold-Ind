// src/utils/axiosConfig.js
import axios from "axios";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 20000,
});

// Attach token to requests
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle unauthorized safely (NO redirect on public pages)
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      const path = window.location.pathname;

      // Public routes → Don't redirect
      if (
        path.startsWith("/login") ||
        path.startsWith("/signup") ||
        path.startsWith("/forgot-password")
      ) {
        return Promise.reject(error);
      }

      // Protected routes → Logout + redirect
      localStorage.removeItem("token");
      window.location.replace("/login");
      return Promise.reject(new Error("Session expired"));
    }

    if (error.code === "ECONNABORTED") {
      alert("Server timeout, try again.");
    }

    return Promise.reject(error);
  }
);

export default instance;
