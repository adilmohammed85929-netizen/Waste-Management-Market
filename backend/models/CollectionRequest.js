const mongoose = require('mongoose');
const { COLLECTION_STATUSES, TIME_SLOTS } = require('../config/constants');

const collectionRequestSchema = new mongoose.Schema(
  {
    listingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WasteListing',
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    collectorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    collectionType: {
      type: String,
      enum: ['Pickup', 'Drop-off'],
      default: 'Pickup',
      required: true,
    },
    scheduledDate: {
      type: String,
      required: [true, 'Collection date is required'],
    },
    timeSlot: {
      type: String,
      enum: TIME_SLOTS,
      required: [true, 'Time slot is required'],
    },
    offeredPrice: {
      type: Number,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: COLLECTION_STATUSES,
      default: 'Pending',
    },
    reportedIssue: {
      hasIssue: { type: Boolean, default: false },
      reason: { type: String, default: '' },
      resolved: { type: Boolean, default: false },
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CollectionRequest', collectionRequestSchema);
