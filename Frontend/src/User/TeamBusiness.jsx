import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { Card, Box, Typography } from "@mui/material";
import GroupsIcon from "@mui/icons-material/Groups";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";

const TeamBusiness = () => {
  const [teamData, setTeamData] = useState(null);

  useEffect(() => {
    const fetchTeamBusiness = async () => {
      try {
        const res = await axios.get("/team/business");
        setTeamData(res.data);
      } catch (err) {
        console.error("Team fetch failed:", err);
      }
    };

    fetchTeamBusiness();
  }, []);

  if (!teamData)
    return (
      <div className="text-center py-5">
        <h4>Loading Team Business...</h4>
      </div>
    );

  return (
    <div className="container my-4">
      <h2 className="fw-bold mb-4 text-center">👥 Team Business Overview</h2>

      {/* Summary Cards */}
      <div className="row g-4 mb-4">
        {/* Total Direct */}
        <div className="col-md-4">
          <Card
            className="p-4 shadow-lg text-center"
            style={{
              borderRadius: "15px",
              background:
                "linear-gradient(135deg, #42A5F5, #1E88E5)",
              color: "white",
            }}
          >
            <GroupsIcon style={{ fontSize: 50 }} />
            <h5 className="mt-3">Total Direct Referrals</h5>
            <h2 className="fw-bold">{teamData.totalDirect}</h2>
          </Card>
        </div>

        {/* Total Team Income */}
        <div className="col-md-4">
          <Card
            className="p-4 shadow-lg text-center"
            style={{
              borderRadius: "15px",
              background:
                "linear-gradient(135deg, #66BB6A, #43A047)",
              color: "white",
            }}
          >
            <MonetizationOnIcon style={{ fontSize: 50 }} />
            <h5 className="mt-3">Total Team Income</h5>
            <h2 className="fw-bold">${teamData.totalTeamIncome}</h2>
          </Card>
        </div>

        {/* Total Team Withdraw */}
        <div className="col-md-4">
          <Card
            className="p-4 shadow-lg text-center"
            style={{
              borderRadius: "15px",
              background:
                "linear-gradient(135deg, #FFA726, #FB8C00)",
              color: "white",
            }}
          >
            <AccountBalanceWalletIcon style={{ fontSize: 50 }} />
            <h5 className="mt-3">Total Team Withdrawal</h5>
            <h2 className="fw-bold">${teamData.totalTeamWithdrawal}</h2>
          </Card>
        </div>
      </div>

      {/* Team Table */}
      <Card
        className="p-4 shadow-lg"
        style={{ borderRadius: "15px", background: "#ffffffcc", backdropFilter: "blur(4px)" }}
      >
        <h4 className="mb-3 fw-bold">Team Members</h4>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead style={{ background: "#0D47A1", color: "white" }}>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Income</th>
                <th>Withdrawal</th>
                <th>Country</th>
                <th>Joined</th>
              </tr>
            </thead>

            <tbody>
              {teamData.teamMembers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    <strong>No team members found.</strong>
                  </td>
                </tr>
              ) : (
                teamData.teamMembers.map((u) => (
                  <tr key={u.userId} className="table-row-hover">
                    <td className="fw-bold">{u.userId}</td>
                    <td>{u.fullName}</td>
                    <td className="text-success fw-bold">${u.totalIncome}</td>
                    <td className="text-danger fw-bold">${u.totalWithdrawal}</td>
                    <td>{u.country}</td>
                    <td>{new Date(u.joinDate).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Small CSS for hover */}
      <style>{`
        .table-row-hover:hover {
          background-color: #e3f2fd !important;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default TeamBusiness;
