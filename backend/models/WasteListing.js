const mongoose = require('mongoose');
const { WASTE_CATEGORIES } = require('../config/constants');

const wasteListingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Waste title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Waste category is required'],
      enum: WASTE_CATEGORIES,
    },
    image: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity in kg is required'],
      min: [0.5, 'Quantity must be at least 0.5 kg'],
    },
    price: {
      type: Number,
      required: [true, 'Expected price in ₹ is required'],
      min: [0, 'Price cannot be negative'],
    },
    location: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
    },
    fullAddress: {
      type: String,
      trim: true,
      default: '',
    },
    availableDates: [
      {
        type: String,
        trim: true,
      },
    ],
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    listingStatus: {
      type: String,
      enum: ['Available', 'Requested', 'Scheduled', 'Completed', 'Cancelled'],
      default: 'Available',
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

wasteListingSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('WasteListing', wasteListingSchema);
