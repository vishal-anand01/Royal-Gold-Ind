// src/utils/auth.js
import { jwtDecode } from "jwt-decode";

// ✅ Validate JWT Token Expiration
export const isTokenValid = () => {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const decoded = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();
    return !isExpired;
  } catch (error) {
    return false;
  }
};

// ✅ Extract Role from JWT Token
export const getRoleFromToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return decoded.role || null;
  } catch (error) {
    return null;
  }
};

// ✅ Optionally Get Full User Info from Token
export const getUserFromToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    return jwtDecode(token); // contains email, role, exp, etc.
  } catch (error) {
    return null;
  }
};
