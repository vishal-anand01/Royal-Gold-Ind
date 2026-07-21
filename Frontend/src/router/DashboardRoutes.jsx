import { Routes, Route, Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import DashboardLayout from "../layouts/DashboardLayout";

import Overview from "../User/Dashboard";
import UserProfile from "../User/UserProfile";
import Settings from "../User/Settings";
import Reports from "../User/Reports";
import Support from "../User/Support";
import Wallet from "../User/Wallet";
import SetTransactionPassword from "../User/SetTransactionPassword";
import DirectTeam from "../User/DirectTeam";
import AllTeam from "../User/AllTeam";
import Unilevel from "../User/Unilevel";
import BusinessHistory from "../User/BusinessHistory";
import Withdraw from "../User/Withdraw";
import WithdrawHistory from "../User/WithdrawHistory";
import AllRatesPage from "../User/AllRatesPage";
import TransferPage from "../User/TransferPage";
import TeamBusiness from "../User/TeamBusiness";
import Deposit from "../User/Deposit";

import AdminOverview from "../Admin/AdminOverview";
import AdminSettings from "../Admin/AdminSettings";
import AdminReports from "../Admin/Reports";
import UserManagement from "../Admin/UserManagement";
import AdminWallets from "../Admin/AdminWallets";
import AdminUserProfilePage from "../Admin/AdminUserProfilePage";
import UserProfilePage from "../Admin/UserProfileDetail";
import AdminWithdrawalHistory from "../Admin/AdminWithdrawalHistory";
import AdminTransferPage from "../Admin/AdminTransferPage";
import AdminTransactionPasswordRequests from "../Admin/AdminTransactionPasswordRequests";
import DeletedUserList from "../Admin/DeletedUsersList";
import DeletedUsersProfile from "../Admin/DeletedUserProfile";
import AdminNotifications from "../Admin/AdminNotifications";
import AdminDeposits from "../Admin/AdminDeposits";

const DashboardRoutes = ({ role }) => {
  const token = localStorage.getItem("token");

  let valid = false;
  try {
    const decoded = jwtDecode(token);
    valid = decoded.exp * 1000 > Date.now();
  } catch {
    valid = false;
  }

  if (!valid) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }

  return (
    <DashboardLayout>
      <Routes>
        {role === "admin" ? (
          <>
            <Route index element={<AdminOverview />} />
            <Route path="dashboard" element={<AdminOverview />} />
            <Route path="user-management" element={<UserManagement />} />
            <Route path="user-profile" element={<AdminUserProfilePage />} />
            <Route path="users/:id" element={<UserProfilePage />} />
            <Route path="deleted-users" element={<DeletedUserList />} />
            <Route path="deleted-users/:id" element={<DeletedUsersProfile />} />
            <Route
              path="transaction-password-requests"
              element={<AdminTransactionPasswordRequests />}
            />
            <Route path="wallets" element={<AdminWallets />} />
            <Route path="deposits-details" element={<AdminDeposits />} />
            <Route
              path="withdrawal-history"
              element={<AdminWithdrawalHistory />}
            />
            <Route
              path="transfer-amount-history"
              element={<AdminTransferPage />}
            />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route
              path="*"
              element={<Navigate to="/admin/dashboard" replace />}
            />
          </>
        ) : (
          <>
            <Route index element={<Overview />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="all-currency-rates" element={<AllRatesPage />} />
            <Route path="wallet" element={<Wallet />} />
            <Route
              path="set-transaction-password"
              element={<SetTransactionPassword />}
            />
            <Route path="transfer-amount" element={<TransferPage />} />
            <Route path="withdraw" element={<Withdraw />} />
            <Route path="withdraw-history" element={<WithdrawHistory />} />
            <Route path="direct-team" element={<DirectTeam />} />
            <Route path="all-team" element={<AllTeam />} />
            <Route path="unilevel" element={<Unilevel />} />
            <Route path="business-history" element={<BusinessHistory />} />
            <Route path="settings" element={<Settings />} />
            <Route path="reports" element={<Reports />} />
            <Route path="support" element={<Support />} />
            <Route path="team-business" element={<TeamBusiness />} />
            <Route path="deposit" element={<Deposit />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        )}
      </Routes>
    </DashboardLayout>
  );
};

export default DashboardRoutes;
