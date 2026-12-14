const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const CollectionRequest = require('../models/CollectionRequest');
const Transaction = require('../models/Transaction');
const { CO2_SAVED_PER_KG } = require('../config/constants');

exports.getAdminDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalResidents,
      totalCollectors,
      totalListings,
      pendingApprovals,
      completedTransactions,
      totalRequests,
      reportedIssues,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'resident' }),
      User.countDocuments({ role: { $in: ['collector', 'recycling_company'] } }),
      WasteListing.countDocuments(),
      WasteListing.countDocuments({ approvalStatus: 'pending' }),
      Transaction.find({ paymentStatus: 'Completed' })
        .populate('listingId', 'category')
        .lean(),
      CollectionRequest.countDocuments(),
      CollectionRequest.countDocuments({
        'reportedIssue.hasIssue': true,
        'reportedIssue.resolved': false,
      }),
    ]);

    const totalWasteRecycled = completedTransactions.reduce(
      (sum, t) => sum + (t.quantity || 0),
      0
    );
    const totalTransactionValue = completedTransactions.reduce(
      (sum, t) => sum + (t.amount || 0),
      0
    );

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalResidents,
        totalCollectors,
        totalListings,
        totalWasteRecycled: Number(totalWasteRecycled.toFixed(1)),
        pendingApprovals,
        totalTransactionValue,
        totalRequests,
        reportedIssues,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, role, status } = req.query;
    const filter = {};

    if (role && role !== 'All') {
      filter.role = role;
    }
    if (status && status !== 'All') {
      filter.accountStatus = status;
    }
    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [{ name: regex }, { email: regex }, { companyName: regex }];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      users,
    });
  } catch (err) {
    next(err);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id).select('-password');
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (String(targetUser._id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own administrator account.',
      });
    }

    targetUser.accountStatus =
      targetUser.accountStatus === 'active' ? 'inactive' : 'active';
    await targetUser.save();

    res.json({
      success: true,
      message: `User account ${
        targetUser.accountStatus === 'active' ? 'activated' : 'deactivated'
      }.`,
      user: targetUser,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (_req, res, next) => {
  try {
    const [listings, transactions, users, requests] = await Promise.all([
      WasteListing.find().lean(),
      Transaction.find({ paymentStatus: 'Completed' })
        .populate('listingId', 'category')
        .lean(),
      User.find({ role: { $ne: 'admin' } }).select('role createdAt').lean(),
      CollectionRequest.find().lean(),
    ]);

    // 1. Category distribution (from listings + completed kg)
    const categoryMap = {};
    for (const l of listings) {
      if (!categoryMap[l.category]) {
        categoryMap[l.category] = { category: l.category, count: 0, kg: 0 };
      }
      categoryMap[l.category].count += 1;
      categoryMap[l.category].kg += l.quantity || 0;
    }
    const categoryDistribution = Object.values(categoryMap).sort(
      (a, b) => b.kg - a.kg
    );

    // 2. Monthly waste collection & transactions (last 6 months + current)
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const now = new Date();
    const monthlySeries = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      monthlySeries.push({
        key,
        month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        wasteKg: 0,
        revenue: 0,
        residents: 0,
        collectors: 0,
      });
    }
    const monthLookup = Object.fromEntries(monthlySeries.map((m) => [m.key, m]));

    for (const tx of transactions) {
      const d = new Date(tx.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (monthLookup[key]) {
        monthLookup[key].wasteKg += tx.quantity || 0;
        monthLookup[key].revenue += tx.amount || 0;
      }
    }

    for (const u of users) {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (monthLookup[key]) {
        if (u.role === 'resident') monthLookup[key].residents += 1;
        else monthLookup[key].collectors += 1;
      }
    }

    // 3. Environmental impact calculations
    const totalKgRecycled = transactions.reduce(
      (sum, t) => sum + (t.quantity || 0),
      0
    );
    const totalCo2SavedKg = transactions.reduce((sum, t) => {
      const cat = t.listingId?.category || 'Other Recyclable Materials';
      return sum + (t.quantity || 0) * (CO2_SAVED_PER_KG[cat] || 1.5);
    }, 0);

    const statusBreakdown = {};
    for (const r of requests) {
      statusBreakdown[r.status] = (statusBreakdown[r.status] || 0) + 1;
    }

    res.json({
      success: true,
      analytics: {
        monthlyWaste: monthlySeries.map(({ key, ...rest }) => rest),
        categoryDistribution,
        statusBreakdown: Object.entries(statusBreakdown).map(([status, count]) => ({
          status,
          count,
        })),
        impact: {
          totalKgRecycled: Number(totalKgRecycled.toFixed(1)),
          co2SavedKg: Number(totalCo2SavedKg.toFixed(1)),
          treesSaved: Math.round(totalKgRecycled / 18),
          waterSavedLitres: Math.round(totalKgRecycled * 28),
          totalTransactions: transactions.length,
          totalVolumeInr: transactions.reduce((s, t) => s + (t.amount || 0), 0),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
