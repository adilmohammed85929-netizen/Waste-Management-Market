const Announcement = require('../models/Announcement');
const Campaign = require('../models/Campaign');
const ContactMessage = require('../models/ContactMessage');
const Transaction = require('../models/Transaction');
const WasteListing = require('../models/WasteListing');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getPublicStats = async (_req, res, next) => {
  try {
    const [transactions, activeListings, residents, collectors, announcements, campaigns] =
      await Promise.all([
        Transaction.find({ paymentStatus: 'Completed' }).lean(),
        WasteListing.countDocuments({
          approvalStatus: 'approved',
          listingStatus: { $in: ['Available', 'Requested'] },
        }),
        User.countDocuments({ role: 'resident', accountStatus: 'active' }),
        User.countDocuments({
          role: { $in: ['collector', 'recycling_company'] },
          accountStatus: 'active',
        }),
        Announcement.find().sort({ createdAt: -1 }).limit(5).lean(),
        Campaign.find().sort({ createdAt: -1 }).limit(6).lean(),
      ]);

    const totalKgRecycled = transactions.reduce(
      (sum, t) => sum + (t.quantity || 0),
      0
    );
    const totalValueInr = transactions.reduce(
      (sum, t) => sum + (t.amount || 0),
      0
    );

    res.json({
      success: true,
      stats: {
        totalKgRecycled: Number(totalKgRecycled.toFixed(1)),
        totalValueInr,
        activeListings,
        residents,
        collectors,
        co2PreventedKg: Number((totalKgRecycled * 2.4).toFixed(1)),
      },
      announcements,
      campaigns,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAnnouncements = async (_req, res, next) => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, announcements });
  } catch (err) {
    next(err);
  }
};

exports.createAnnouncement = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    const announcement = await Announcement.create({
      title,
      description,
      category: category || 'Update',
      createdBy: req.user._id,
    });

    const users = await User.find({
      role: { $ne: 'admin' },
      accountStatus: 'active',
    }).select('_id');

    if (users.length > 0) {
      await Notification.insertMany(
        users.map((u) => ({
          userId: u._id,
          title: `Community Announcement: ${title}`,
          message: description.slice(0, 140),
          type: 'announcement',
          link: '/marketplace',
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: 'Announcement published to the community!',
      announcement,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Announcement removed.' });
  } catch (err) {
    next(err);
  }
};

exports.getCampaigns = async (_req, res, next) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json({ success: true, campaigns });
  } catch (err) {
    next(err);
  }
};

exports.createCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Recycling campaign created!',
      campaign,
    });
  } catch (err) {
    next(err);
  }
};

exports.submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'All contact form fields are required.',
      });
    }
    const contact = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });
    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our Bengaluru community team will reply shortly.',
      contact,
    });
  } catch (err) {
    next(err);
  }
};

exports.getContactMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
  } catch (err) {
    next(err);
  }
};

exports.markMessageReviewed = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'Reviewed' },
      { new: true }
    );
    res.json({ success: true, message: 'Feedback marked reviewed.', contact: msg });
  } catch (err) {
    next(err);
  }
};
