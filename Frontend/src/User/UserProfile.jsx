import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "../utils/axiosConfig";
import { isTokenValid } from "../utils/auth";
import { useUser } from "../context/UserContext";
import { FaCamera } from "react-icons/fa";
import { useTheme } from "@mui/material/styles"; // Add this

import { IconButton, InputAdornment } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { TextField, Button, Box } from "@mui/material";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaGlobe,
  FaIdBadge,
  FaCalendarAlt,
  FaLock,
  FaKey,
} from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";

const UserProfile = () => {
  const [isSending, setIsSending] = useState(false); // 🆕 Add this to your component state
  const { fetchUser, setUser } = useUser();
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [imageUrl, setImageUrl] = useState(null); // 🆕 uploaded image state
  const theme = useTheme();

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    fullName: "",
    contactNumber: "",
    country: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });


  const [emailForm, setEmailForm] = useState({
    email: "",
    oldOtp: "",
    newOtp: "",
  });

  const [otpVisibility, setOtpVisibility] = useState(false);

  const [emailVerified, setEmailVerified] = useState({
    old: false,
    new: false,
  });

  useEffect(() => {
    if (!isTokenValid()) window.location.href = "/login";
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await axios.get("/dashboard-data");
        setUserData(data);
        setFormData({
          fullName: data.fullName || "",
          contactNumber: data.contactNumber || "",
          country: data.country || "",
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      await axios.put("/update-profile", formData);
      await fetchUser();
      setIsEditing(false);
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const handlePasswordSubmit = async () => {
    try {
      await axios.post("/change-password", passwordForm);
      alert("Password updated successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      console.error("Password update failed", err);
      alert("Password update failed. Check console.");
    }
  };

  const handleEmailOtp = async () => {
    try {
      await axios.post("/verify-otp-email", { email: emailForm.email });
      setEmailStep(2);
    } catch (err) {
      alert("Failed to send OTP");
    }
  };

  const handleEmailUpdate = async () => {
    try {
      await axios.post("/update-email", emailForm);
      alert("Email updated successfully");
      setEmailForm({ email: "", otp: "" });
      setEmailStep(1);
    } catch (err) {
      alert("Email update failed");
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="text-center text-danger mt-5">
        <h6>Unable to load user profile data.</h6>
      </div>
    );
  }

  const { username, role, referredBy, createdAt } = userData;

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      setUploading(true);
      const { data } = await axios.put("/update-profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // ✅ Update local state immediately
      setImageUrl(data.user.profileImage);
      await fetchUser(); // ✅ context refresh (sidebar/header me bhi update ho jaye)
    } catch (err) {
      console.error("Image upload failed", err);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const getTabStyle = (tab) => ({
    backgroundColor: activeTab === tab ? theme.palette.background.paper : "transparent",
    color: activeTab === tab ? theme.palette.text.primary : "#555",
    border: activeTab === tab ? `1px solid ${theme.palette.divider}` : "none",
    borderRadius: "4px",
    padding: "8px 16px",
  });

  return (
    <>
      <Helmet>
        <title>Profile | BOTALPHA</title>
      </Helmet>

      <div className="container-fluid p-0" style={{ color: theme.palette.text.primary }}>
        <div
          className="shadow text-white text-center py-5"
          style={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          }}
        >
          <div style={{ position: "relative", display: "inline-block" }}>
            {/* Profile Image / Default Avatar */}
            <img
              src={
                imageUrl ||
                userData?.profileImage ||
                `https://ui-avatars.com/api/?name=${formData.fullName}&background=random&size=128`
              }
              className="rounded-circle mb-3 border border"
              alt="User Avatar"
              width={120}
              height={120}
              style={{ borderColor: theme.palette.background.paper }}
            />

            {/* Edit Icon */}
            <label
              htmlFor="profileImageUpload"
              style={{
                position: "absolute",
                bottom: 10,
                right: 10,
                backgroundColor: "#fff",
                borderRadius: "50%",
                padding: "1px 5px",
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              }}
            >
              <FaCamera color="#2563eb" />
            </label>
            <input
              id="profileImageUpload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />

            {/* Uploading loader */}
            {uploading && (
              <div
                style={{
                  position: "absolute",
                  top: "35%",
                  left: "35%",
                  backgroundColor: "rgba(0,0,0,0.5)",
                  borderRadius: "50%",
                  padding: "10px",
                  color: "white",
                  fontSize: "14px",
                }}
              >
                Uploading...
              </div>
            )}
          </div>

          <h3 className="fw-bold" style={{ color: theme.palette.text.primary }}>{formData.fullName}</h3>
          {/* <p className="text-light">{role} - Member</p> */}
        </div>
        <div className="container mt-4">
          <ul className="nav nav-tabs justify-content-start">
            <li className="nav-item">
              <button
                className="nav-link"
                style={getTabStyle("profile")}
                onClick={() => setActiveTab("profile")}
              >
                Profile
              </button>
            </li>
            <li className="nav-item">
              <button
                className="nav-link"
                style={getTabStyle("password")}
                onClick={() => setActiveTab("password")}
              >
                Change Password
              </button>
            </li>
            <li className="nav-item">
              <button
                className="nav-link"
                style={getTabStyle("email")}
                onClick={() => setActiveTab("email")}
              >
                Update Email
              </button>
            </li>
          </ul>

          <div className="tab-content p-4  rounded-bottom shadow-sm" style={{
            border: `1px solid ${activeTab ? theme.palette.divider : "#ddd"}`,
            borderRadius: "0 0 8px 8px",
          }}>
            {activeTab === "profile" && (
              <div className="row g-4">
                <ProfileCard
                  icon={<FaUser />} label="Full Name"
                  value={isEditing ? (
                    <input type="text" name="fullName" className="form-control" value={formData.fullName} onChange={handleChange} />
                  ) : (
                    formData.fullName
                  )}
                  color="#1e3a8a"
                />
                <ProfileCard icon={<FaEnvelope />} label="Email" value={username} color="#0d9488" />
                <ProfileCard
                  icon={<FaPhone />} label="Contact Number"
                  value={isEditing ? (
                    <input type="text" name="contactNumber" className="form-control" value={formData.contactNumber} onChange={handleChange} />
                  ) : (
                    formData.contactNumber
                  )}
                  color="#ea580c"
                />
                <ProfileCard
                  icon={<FaGlobe />} label="Country"
                  value={isEditing ? (
                    <input type="text" name="country" className="form-control" value={formData.country} onChange={handleChange} />
                  ) : (
                    formData.country
                  )}
                  color="#9333ea"
                />
                <ProfileCard icon={<FaIdBadge />} label="Referred By" value={referredBy || "N/A"} color="#0f766e" />
                <ProfileCard icon={<FaCalendarAlt />} label="Joined At" value={new Date(createdAt).toLocaleString()} color="#2563eb" />

                <div className="text-end">
                  {isEditing ? (
                    <>
                      <button className="btn btn-success me-2" onClick={handleSave}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
                    </>
                  ) : (
                    <button className="btn btn-primary" onClick={() => setIsEditing(true)}>Edit Profile</button>
                  )}
                </div>
              </div>
            )}


            {
              activeTab === "password" && (
                <Box sx={{ maxWidth: 420 }}>
                  {/* ✅ Define state before return */}
                  {/* const [showPassword, setShowPassword] = useState({
            current: false,
            new: false,
            confirm: false,
        }); */}

                  {/* Current Password */}
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Current Password"
                    name="currentPassword"
                    type={showPassword.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    variant="outlined"
                    size="small"
                    InputProps={{
                      style: {
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowPassword((prev) => ({
                                ...prev,
                                current: !prev.current,
                              }))
                            }
                            edge="end"
                          >
                            {showPassword.current ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* New Password */}
                  <TextField
                    fullWidth
                    margin="normal"
                    label="New Password"
                    name="newPassword"
                    type={showPassword.new ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    variant="outlined"
                    size="small"
                    InputProps={{
                      style: {
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowPassword((prev) => ({
                                ...prev,
                                new: !prev.new,
                              }))
                            }
                            edge="end"
                          >
                            {showPassword.new ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* Confirm Password */}
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Confirm Password"
                    name="confirmPassword"
                    type={showPassword.confirm ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    variant="outlined"
                    size="small"
                    InputProps={{
                      style: {
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowPassword((prev) => ({
                                ...prev,
                                confirm: !prev.confirm,
                              }))
                            }
                            edge="end"
                          >
                            {showPassword.confirm ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Box textAlign="center" mt={2}>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={handlePasswordSubmit}
                    >
                      Update Password
                    </Button>
                  </Box>
                </Box>
              )
            }


            {activeTab === "email" && (
              <div>
                {/* Current Email */}
                <div className="row mb-3 align-items-center">
                  <div className="col-md-4">
                    <label>Current Email</label>
                    <input type="email" className="form-control" value={userData.username} disabled style={{
                      backgroundColor: theme.palette.background.paper,
                      color: theme.palette.text.primary,
                    }} />
                  </div>

                  {otpVisibility && (
                    <div className="col-md-4">
                      <label>OTP (Old Email)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={emailForm.oldOtp}
                        onChange={(e) => setEmailForm({ ...emailForm, oldOtp: e.target.value })}
                        disabled={emailVerified.old}
                        style={{
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                        }} />
                    </div>
                  )}

                  {otpVisibility && (
                    <div className="col-md-2 d-flex align-items-end pt-4">
                      {emailVerified.old ? (
                        <span className="text-success fw-bold">✅ Verified</span>
                      ) : (
                        <button
                          className="btn btn-success w-100"
                          disabled={!emailForm.oldOtp}
                          onClick={() => {
                            axios.post("/verify-email-otp", {
                              email: userData.username,
                              otp: emailForm.oldOtp,
                            })
                              .then(() => {
                                setEmailVerified((prev) => ({ ...prev, old: true }));
                                alert("✅ Old email verified");
                              })
                              .catch(() => {
                                alert("❌ Incorrect OTP for old email");
                              });
                          }}
                        >
                          Verify Old
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* New Email */}
                <div className="row mb-3 align-items-center">
                  <div className="col-md-4">
                    <label>New Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={emailForm.email}
                      onChange={(e) => {
                        setEmailForm({ ...emailForm, email: e.target.value });
                        setOtpVisibility(false);
                        setEmailVerified({ old: false, new: false });
                      }}
                      style={{
                        backgroundColor: theme.palette.background.paper,
                        color: theme.palette.text.primary,
                      }} />
                  </div>

                  {otpVisibility && (
                    <div className="col-md-4">
                      <label>OTP (New Email)</label>
                      <input
                        type="text"
                        className="form-control"
                        value={emailForm.newOtp}
                        onChange={(e) => setEmailForm({ ...emailForm, newOtp: e.target.value })}
                        disabled={emailVerified.new}
                        style={{
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                        }} />
                    </div>
                  )}

                  {otpVisibility && (
                    <div className="col-md-2 d-flex align-items-end pt-4">
                      {emailVerified.new ? (
                        <span className="text-success fw-bold">✅ Verified</span>
                      ) : (
                        <button
                          className="btn btn-success w-100"
                          disabled={!emailForm.newOtp}
                          onClick={() => {
                            axios.post("/verify-email-otp", {
                              email: emailForm.email,
                              otp: emailForm.newOtp,
                            })
                              .then(() => {
                                setEmailVerified((prev) => ({ ...prev, new: true }));
                                alert("✅ New email verified");
                              })
                              .catch(() => {
                                alert("❌ Incorrect OTP for new email");
                              });
                          }}
                        >
                          Verify New
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* SEND OTP BUTTON */}
                {!otpVisibility && (
                  <div className="row">
                    <div className="col-md-4 offset-md-0">
                      <button
                        className="btn btn-warning w-100"
                        disabled={!emailForm.email || isSending} // disable during sending
                        onClick={async () => {
                          setIsSending(true); // 🟡 start loading
                          try {
                            await axios.post("/send-update-email-otp", {
                              oldEmail: userData.username,
                              newEmail: emailForm.email,
                            });

                            setOtpVisibility(true);
                            alert("OTPs sent to both emails.");
                          } catch (err) {
                            if (err.response?.status === 409) {
                              alert("This email is already registered. Use another one.");
                            } else {
                              alert("Failed to send OTP.");
                              console.error(err);
                            }
                          } finally {
                            setIsSending(false); // 🔵 stop loading regardless of success/failure
                          }
                        }}
                      >
                        {isSending ? "Sending..." : "🔐 Send OTP"}
                      </button>
                    </div>
                  </div>
                )}

                {/* FINAL UPDATE BUTTON */}
                {emailVerified.old && emailVerified.new && (
                  <div className="text-center mt-4">
                    <button
                      className="btn btn-primary"
                      onClick={async () => {
                        try {
                          await axios.post("/update-email-final", {
                            oldEmail: userData.username,
                            newEmail: emailForm.email,
                          });
                          alert("✅ Email updated successfully");
                          setEmailForm({ email: "", oldOtp: "", newOtp: "" });
                          setOtpVisibility(false);
                          setEmailVerified({ old: false, new: false });
                          window.location.reload();
                        } catch (err) {
                          console.error(err);
                          alert("❌ Failed to update email");
                        }
                      }}
                    >
                      🔄 Update Now
                    </button>
                  </div>
                )}

                <p className="text-muted mt-3">
                  <strong>Note:</strong> OTPs are different for each email. Verify both before updating.
                </p>
              </div>
            )}


          </div>
        </div>
      </div>
    </>
  );
};


const ProfileCard = ({ icon, label, value, color }) => {
  const theme = useTheme();

  return (
    <div className="col-md-6">
      <div
        className="card h-100 shadow-sm border-0"
        style={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }}
      >
        <div className="card-body d-flex align-items-center">
          <div
            className="me-3 d-flex align-items-center justify-content-center"
            style={{
              backgroundColor: color,
              width: "50px",
              height: "50px",
              borderRadius: "50%",
              color: "#fff",
              fontSize: "20px",
            }}
          >
            {icon}
          </div>
          <div style={{ flexGrow: 1 }}>
            <h6
              className="mb-1"
              style={{ color: theme.palette.text.secondary }}
            >
              {label}
            </h6>
            <div>{value}</div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default UserProfile;
