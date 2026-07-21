import { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";

const useUserData = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("/dashboard-data");
        const data = res.data;

        // Normalize fields
        setUser({
          ...data,
          name: data.fullName || "", // fallback
        });
      } catch (err) {
        console.error("User data fetch failed", err);
      }
    };

    fetchUser();
  }, []);

  return user;
};

export default useUserData;
