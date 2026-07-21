const User = require("../models/User");

exports.getTeamBusiness = async (req, res) => {
  try {
    // Step-0: Identify the correct logged user
    const loggedUser = await User.findById(req.user.id).lean();
    if (!loggedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const myReferralCode = loggedUser.userId; // e.g., "RGI2"

    // Step-1: Find users referred by ME (correct filter)
    const directRefs = await User.find({ referredBy: myReferralCode })
      .select("userId fullName country contactNumber profileImage summary createdAt")
      .lean();

    // Step-2: Prepare summary
    let totalTeamIncome = 0;
    let totalTeamWithdrawal = 0;

    const teamList = directRefs.map((ref) => {
      totalTeamIncome += ref.summary?.totalIncome || 0;
      totalTeamWithdrawal += ref.summary?.totalWithdrawal || 0;

      return {
        userId: ref.userId,
        fullName: ref.fullName,
        country: ref.country,
        contact: ref.contactNumber,
        profileImage: ref.profileImage,
        totalIncome: ref.summary?.totalIncome || 0,
        totalWithdrawal: ref.summary?.totalWithdrawal || 0,
        joinDate: ref.createdAt,
      };
    });

    res.json({
      totalDirect: directRefs.length,
      totalTeamIncome,
      totalTeamWithdrawal,
      teamMembers: teamList,
    });

  } catch (err) {
    console.error("Team Business Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getTeamBusinessAdmin = async (req, res) => {
  try {
    const mongoId = req.params.userId; // This is _id from URL

    // 1️⃣ First find user to get correct USERID (Ex: RGI2)
    const user = await User.findById(mongoId).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const refId = user.userId; // This is the actual referral ID stored in other users

    // 2️⃣ Now fetch users who were referred by this userId
    const directRefs = await User.find({ referredBy: refId })
      .select("userId fullName country summary createdAt")
      .lean();

    let totalTeamIncome = 0;
    let totalTeamWithdrawal = 0;

    const teamMembers = directRefs.map((ref) => {
      totalTeamIncome += ref.summary?.totalIncome || 0;
      totalTeamWithdrawal += ref.summary?.totalWithdrawal || 0;

      return {
        userId: ref.userId,
        fullName: ref.fullName,
        country: ref.country,
        totalIncome: ref.summary?.totalIncome || 0,
        totalWithdrawal: ref.summary?.totalWithdrawal || 0,
        joinDate: ref.createdAt,
      };
    });

    res.json({
      totalDirect: directRefs.length,
      totalTeamIncome,
      totalTeamWithdrawal,
      teamMembers,
    });

  } catch (error) {
    console.error("Team Business Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
