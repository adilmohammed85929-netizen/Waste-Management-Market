const Transaction = require('../models/Transaction');
const WasteListing = require('../models/WasteListing');
const CollectionRequest = require('../models/CollectionRequest');
const { CO2_SAVED_PER_KG } = require('../config/constants');

exports.createTransaction = async (req, res, next) => {
  try {
    const { listingId, buyerId, sellerId, amount, quantity, paymentMethod } =
      req.body;

    const tx = await Transaction.create({
      listingId,
      buyerId: buyerId || req.user._id,
      sellerId,
      amount: Number(amount),
      quantity: Number(quantity),
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: 'Completed',
    });

    res.status(201).json({
      success: true,
      message: 'Transaction recorded successfully.',
      transaction: tx,
    });
  } catch (err) {
    next(err);
  }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'resident') {
      filter.sellerId = req.user._id;
    } else if (
      req.user.role === 'collector' ||
      req.user.role === 'recycling_company'
    ) {
      filter.buyerId = req.user._id;
    }

    const transactions = await Transaction.find(filter)
      .populate('listingId', 'title category location image')
      .populate('buyerId', 'name companyName role phone')
      .populate('sellerId', 'name phone address')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      transactions,
    });
  } catch (err) {
    next(err);
  }
};

exports.getResidentStats = async (req, res, next) => {
  try {
    const sellerId = req.user._id;

    const [listings, requests, transactions] = await Promise.all([
      WasteListing.find({ sellerId }).lean(),
      CollectionRequest.find({ sellerId }).lean(),
      Transaction.find({ sellerId, paymentStatus: 'Completed' })
        .populate('listingId', 'category')
        .lean(),
    ]);

    const totalListings = listings.length;
    const activeListings = listings.filter(
      (l) =>
        l.approvalStatus === 'approved' &&
        ['Available', 'Requested', 'Scheduled'].includes(l.listingStatus)
    ).length;

    const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
    const completedCollections = requests.filter(
      (r) => r.status === 'Completed'
    ).length;

    const totalEarnings = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalKg = transactions.reduce((sum, t) => sum + (t.quantity || 0), 0);

    const co2SavedKg = transactions.reduce((sum, t) => {
      const cat = t.listingId?.category || 'Other Recyclable Materials';
      const factor = CO2_SAVED_PER_KG[cat] || 1.5;
      return sum + (t.quantity || 0) * factor;
    }, 0);

    res.json({
      success: true,
      stats: {
        totalListings,
        activeListings,
        pendingRequests,
        completedCollections,
        totalEarnings,
        totalKgRecycled: totalKg,
        rewardPoints: req.user.rewardPoints || 0,
        co2SavedKg: Number(co2SavedKg.toFixed(1)),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getCollectorStats = async (req, res, next) => {
  try {
    const collectorId = req.user._id;

    const [availableListingsCount, requests, transactions] = await Promise.all([
      WasteListing.countDocuments({
        approvalStatus: 'approved',
        listingStatus: { $in: ['Available', 'Requested'] },
      }),
      CollectionRequest.find({ collectorId }).lean(),
      Transaction.find({ buyerId: collectorId, paymentStatus: 'Completed' })
        .populate('listingId', 'category title')
        .lean(),
    ]);

    const activeRequests = requests.filter((r) =>
      ['Pending', 'Accepted'].includes(r.status)
    ).length;
    const scheduledPickups = requests.filter((r) =>
      ['Scheduled', 'Picked Up'].includes(r.status)
    ).length;
    const completedCollections = requests.filter(
      (r) => r.status === 'Completed'
    ).length;

    const totalWasteCollected = transactions.reduce(
      (sum, t) => sum + (t.quantity || 0),
      0
    );
    const totalSpent = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    // Estimated recycled resale/value recovered (~1.35x raw scrap value)
    const estimatedRecycledRevenue = Math.round(totalSpent * 1.35);

    res.json({
      success: true,
      stats: {
        availableListings: availableListingsCount,
        activeRequests,
        scheduledPickups,
        completedCollections,
        totalWasteCollected,
        totalEarnings: estimatedRecycledRevenue,
        totalPurchaseValue: totalSpent,
      },
    });
  } catch (err) {
    next(err);
  }
};
