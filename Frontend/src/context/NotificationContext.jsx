import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import axios from "../utils/axiosConfig";
import socket from "../utils/socket"; // ✅ centralized socket instance
import { useUser } from "./UserContext";

const NotificationContext = createContext();
export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const { user } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // ------------------ INITIAL FETCH ------------------
  const fetchNotifications = async () => {
    try {
      const res = await axios.get("/notifications");

      setNotifications(res.data);
      setUnreadCount(res.data.filter((n) => !n.isRead).length);
    } catch (err) {
      console.error("❌ Failed to fetch notifications", err);
    }
  };

 useEffect(() => {
    if (!user || user.role !== "admin") return;   // 🚫 USER WILL NOT FETCH
    fetchNotifications();
}, [user]);


  // ------------------ SOCKET CONNECTION ------------------
  useEffect(() => {
    if (!user || user.role !== "admin") return;

    console.log("🔌 Initializing admin socket…");   // ------------------

    socket.emit("registerAdmin");

    const onConnect = () => {
      console.log("🟢 Socket Connected:", socket.id);  // ------------------
    };

    const onError = (err) => {
      console.error("❌ Socket Connection Error:", err.message);
    };

    const onNewNotification = (data) => {
      console.log("🔥 REAL-TIME Notification Received:", data);

      setNotifications((prev) => [data, ...prev]);
      setUnreadCount((c) => c + 1);

      try {
        const sound = new Audio("/notification.mp3");
        sound.volume = 0.25;
        sound.play();
      } catch {}
    };

    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.on("newNotification", onNewNotification);

    // SAFE CLEANUP
    return () => {
      console.log("🔴 Cleaning up socket listeners…");
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.off("newNotification", onNewNotification);
    };
  }, [user]);

  // ------------------ MARK READ ------------------
  const markRead = async (id) => {
    try {
      await axios.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );

      setUnreadCount((c) => Math.max(c - 1, 0));
    } catch (err) {
      console.error("❌ Mark read failed", err);
    }
  };

  // ------------------ MARK ALL READ ------------------
  const markAllRead = async () => {
    try {
      await axios.put("/notifications/mark-all/read");

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("❌ Mark all read failed", err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
