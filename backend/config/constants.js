const WASTE_CATEGORIES = [
  'Plastic',
  'Paper and Cardboard',
  'Glass',
  'Metal and Aluminium',
  'Electronic Waste',
  'Textile and Clothing',
  'Organic Waste',
  'Used Batteries',
  'Other Recyclable Materials',
];

const DEMO_LOCATIONS = [
  'Bengaluru',
  'Whitefield',
  'Electronic City',
  'Indiranagar',
  'Jayanagar',
  'Marathahalli',
];

const TIME_SLOTS = [
  '09:00 AM - 12:00 PM',
  '12:00 PM - 03:00 PM',
  '03:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
];

const COLLECTION_STATUSES = [
  'Pending',
  'Accepted',
  'Scheduled',
  'Picked Up',
  'Completed',
  'Cancelled',
];

// Approximate CO2 kg saved per kg recycled by material category
const CO2_SAVED_PER_KG = {
  Plastic: 2.5,
  'Paper and Cardboard': 1.4,
  Glass: 0.6,
  'Metal and Aluminium': 8.5,
  'Electronic Waste': 12.0,
  'Textile and Clothing': 3.6,
  'Organic Waste': 0.9,
  'Used Batteries': 6.0,
  'Other Recyclable Materials': 1.5,
};

const USER_ROLES = ['resident', 'collector', 'recycling_company', 'admin'];

module.exports = {
  WASTE_CATEGORIES,
  DEMO_LOCATIONS,
  TIME_SLOTS,
  COLLECTION_STATUSES,
  CO2_SAVED_PER_KG,
  USER_ROLES,
};
