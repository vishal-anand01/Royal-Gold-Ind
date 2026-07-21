const express = require("express");
const router = express.Router();

const roleCheck = require("../middleware/roleCheck");

const loginController = require("../controllers/login");
const signupController = require("../controllers/signup");
const emailOtpController = require("../controllers/emailOtp");
const forgotController = require("../controllers/forgotPassword");
const getDashboardData = require("../controllers/dashboardController");
const changePassword = require("../controllers/changePassword");
const emailUpdateOtp = require("../controllers/emailOtpController");
const auth = require("../middleware/auth");
const verifyCaptcha = require("../middleware/verifyCaptcha");
const adminController = require("../controllers/adminController.js");
const depositController = require("../controllers/depositController");

const {
  setTransactionPassword,
} = require("../controllers/setTransactionPassword");
const walletController = require("../controllers/walletController");
const walletOtpController = require("../controllers/walletOtpController");

const AdminUserProfileController = require("../controllers/AdminUserProfileController");

const UserDashboard = require("../controllers/userdashboardController.js");

const withdrawalController = require("../controllers/withdrawalController.js");

const searchController = require("../controllers/searchController.js");
// ✅ Multer upload middleware from updateProfile
const { upload, updateProfile } = require("../controllers/updateProfile");

const ExchchangeRates = require("../controllers/forexController.js");

const transferCtrl = require("../controllers/transferController");

const goldRatesRouter = require("../controllers/goldRates");

const deletedUserController = require("../controllers/deletedUserController");

const NotifictaionController = require("../controllers/notificationController.js");

const TeamBusiness = require("../controllers/teamController.js");

// 🔐 User Dashboard Routes---------------------------
// User side
router.get("/user-dashboard-data", auth, UserDashboard.getDashboardData);

// admin dashboard routes
router.get(
  "/admin/user-dashboard/:id",
  auth,
  roleCheck("admin"),
  UserDashboard.getDashboardDataByAdmin
);
router.post(
  "/admin/user-dashboard/:id",
  auth,
  roleCheck("admin"),
  UserDashboard.updateDashboardDataByAdmin
);

// 🔐 Auth routes
router.post("/login", verifyCaptcha, loginController.login);
router.post("/signup", signupController.signup);
router.post("/send-otp-email", emailOtpController.sendOtp);
router.post("/verify-otp-email", emailOtpController.verifyOtp);
router.post("/check-user", forgotController.checkUser);
router.post("/check-email", signupController.checkEmailExists);
router.post("/reset-password", forgotController.resetPassword);

// 🔐 Admin Routes
router.get("/stats", auth, adminController.getAdminStats);

router.put("/user/update-last-login", auth, adminController.updateLastLogin);

router.get("/users", auth, adminController.getAllUsers);
router.put("/users/:id", auth, adminController.updateUser);
router.delete("/users/:id", auth, adminController.deleteUser);

// 🔐 Protected routes
router.get("/dashboard-data", auth, getDashboardData.getDashboardData);
router.put("/update-profile", auth, upload, updateProfile);
router.post("/change-password", auth, changePassword.changePassword);

// ✅ Email update flow with dual OTPs
router.post("/send-update-email-otp", auth, emailUpdateOtp.sendOtpToBoth);
router.post("/verify-email-otp", auth, emailUpdateOtp.verifyEmailOtp);
router.post(
  "/update-email-final",
  auth,
  emailUpdateOtp.updateEmailIfBothVerified
);

// Wallet Routes
router.post("/set-transaction-password", auth, setTransactionPassword);
router.post("/wallet/add", auth, walletController.addWallet);
router.get("/wallet/my", auth, walletController.getWalletsByUser);
router.delete("/wallet/:id", auth, walletController.deleteWallet);
router.get(
  "/admin/wallets",
  auth,
  roleCheck("admin"),
  walletController.getAllWallets
);
router.put(
  "/admin/wallet/:id/status",
  auth,
  roleCheck("admin"),
  walletController.updateWalletStatus
);
// Admin delete wallet
router.delete(
  "/admin/wallet/:id",
  auth,
  roleCheck("admin"),
  walletController.adminDeleteWallet
);

// Wallet OTP routes
router.post("/wallet/send-otp", auth, walletOtpController.sendWalletOtp);
router.post("/wallet/verify-otp", auth, walletOtpController.verifyWalletOtp);

// Admin User Management Routes
router.get("/admin/users/:id", auth, AdminUserProfileController.getUserDetails);
router.get("/admin/users", auth, AdminUserProfileController.getAllUsers);

router.post(
  "/user/withdraw/request",
  auth,
  withdrawalController.requestWithdrawal
);
router.get(
  "/user/withdraw/history",
  auth,
  withdrawalController.getMyWithdrawals
);
router.get(
  "/admin/withdrawals",
  auth,
  roleCheck("admin"),
  withdrawalController.getAllWithdrawals
);
router.put(
  "/admin/withdrawals/:id/status",
  auth,
  roleCheck("admin"),
  withdrawalController.updateWithdrawalStatus
);
router.delete(
  "/admin/withdrawals/:id",
  auth,
  roleCheck("admin"),
  withdrawalController.deleteWithdrawal
);

// searchController.js
router.get("/search", auth, searchController.globalSearch);

// 👉 New Forex Route
router.get("/forex/rate", auth, ExchchangeRates.getRates);

// ---------Money transfer Routes--------------
// 🟢 User Routes
router.get("/transfer/list/users", auth, transferCtrl.getAllUsers);
router.post("/transfer/request", auth, transferCtrl.requestTransfer);
router.get("/transfer/history", auth, transferCtrl.getUserTransfers);

// 🔴 Admin Routes
router.get("/transfer/pending", auth, transferCtrl.getPendingTransfers);
router.post("/transfer/:id/approve", auth, transferCtrl.approveTransfer);
router.post("/transfer/:id/reject", auth, transferCtrl.rejectTransfer);
router.get("/transfer/all", auth, transferCtrl.getAllTransfers);

// Gold Rates Route
router.get("/gold/live-rates", auth, goldRatesRouter.getLiveGoldRates);

// 🗑️ Deleted Users Routes
router.get(
  "/admin/deleted-users",
  auth,
  deletedUserController.getAllDeletedUsers
);
router.get(
  "/admin/deleted-users/:id",
  auth,
  deletedUserController.getDeletedUserDetails
);

// 🛎️ Notifications
router.get(
  "/notifications",
  auth,
  roleCheck("admin"),
  NotifictaionController.getAllNotifications
);

// ⚠️ mark-all must come BEFORE /:id
router.put(
  "/notifications/mark-all/read",
  auth,
  roleCheck("admin"),
  NotifictaionController.markAllRead
);

router.put(
  "/notifications/:id/read",
  auth,
  roleCheck("admin"),
  NotifictaionController.markRead
);

// Team Buissness----------
router.get("/team/business", auth, TeamBusiness.getTeamBusiness);

router.get(
  "/admin/team/business/:userId",
  auth,
  TeamBusiness.getTeamBusinessAdmin
);

// Deposit Section---------------------
// USER
router.post("/user/deposit/request", auth, depositController.requestDeposit);
router.get("/user/deposit/history", auth, depositController.getMyDeposits);

/* ---------- ADMIN ---------- */

router.get("/admin/deposits", auth, depositController.getAllDeposits);
router.post("/admin/deposit/:id/approve", auth, depositController.approveDeposit);
router.post("/admin/deposit/:id/reject", auth, depositController.rejectDeposit);
router.delete("/admin/deposit/:id", auth, depositController.deleteDeposit);


module.exports = router;
