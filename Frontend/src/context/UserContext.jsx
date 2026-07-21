import { createContext, useContext, useState, useEffect } from "react";
import axios from "../utils/axiosConfig";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // ✅ loading state add

  const fetchUser = async () => {
    const token = localStorage.getItem("token");

    // 🔑 Token check — bina token ke fetch mat karo
    if (!token) {
      // console.log("⚠️ No token found, skipping user fetch");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await axios.get("/dashboard-data");
      const data = res.data;
      setUser({ ...data, name: data.fullName || "" });
    } catch (err) {
      console.error("User fetch failed", err);
      setUser(null); // ❌ Clear user on failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, fetchUser, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
