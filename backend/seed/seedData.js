require('dotenv').config();
const User = require('../models/User');
const WasteListing = require('../models/WasteListing');
const CollectionRequest = require('../models/CollectionRequest');
const Transaction = require('../models/Transaction');
const Review = require('../models/Review');
const Announcement = require('../models/Announcement');
const Campaign = require('../models/Campaign');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');
const { connectDB } = require('../config/db');

function monthsAgo(n, dayOffset = 5) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  d.setDate(Math.max(1, Math.min(25, dayOffset)));
  return d;
}

function futureDateStr(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

async function seedDatabase({ clearExisting = true } = {}) {
  if (clearExisting) {
    await Promise.all([
      User.deleteMany({}),
      WasteListing.deleteMany({}),
      CollectionRequest.deleteMany({}),
      Transaction.deleteMany({}),
      Review.deleteMany({}),
      Announcement.deleteMany({}),
      Campaign.deleteMany({}),
      Notification.deleteMany({}),
      ContactMessage.deleteMany({}),
    ]);
  }

  // 1. Administrator (1)
  const admin = await User.create({
    name: 'Ananya Rao (Demo Admin)',
    email: 'admin@ecocycle.in',
    password: 'Password@123',
    phone: '9845000001',
    role: 'admin',
    address: {
      street: '100 Feet Road, HAL 2nd Stage',
      area: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    accountStatus: 'active',
    isDemo: true,
    createdAt: monthsAgo(5, 2),
  });

  // 2. Residents (10)
  const residentProfiles = [
    {
      name: 'Aarav Sharma',
      email: 'aarav.resident@ecocycle.in',
      phone: '9845011101',
      area: 'Whitefield',
      street: 'ITPL Main Road, Brookefield',
      pincode: '560066',
      points: 420,
      kg: 84,
      month: 5,
    },
    {
      name: 'Priya Nair',
      email: 'priya.resident@ecocycle.in',
      phone: '9845011102',
      area: 'Indiranagar',
      street: '12th Main Road, Doopanahalli',
      pincode: '560008',
      points: 350,
      kg: 70,
      month: 4,
    },
    {
      name: 'Karthik Reddy',
      email: 'karthik.resident@ecocycle.in',
      phone: '9845011103',
      area: 'Electronic City',
      street: 'Neeladri Nagar Phase 1',
      pincode: '560100',
      points: 290,
      kg: 58,
      month: 4,
    },
    {
      name: 'Meera Krishnan',
      email: 'meera.resident@ecocycle.in',
      phone: '9845011104',
      area: 'Jayanagar',
      street: '4th Block, 11th Main',
      pincode: '560011',
      points: 510,
      kg: 102,
      month: 3,
    },
    {
      name: 'Rohan Deshmukh',
      email: 'rohan.resident@ecocycle.in',
      phone: '9845011105',
      area: 'Marathahalli',
      street: 'Outer Ring Road, Munnekolala',
      pincode: '560037',
      points: 185,
      kg: 37,
      month: 3,
    },
    {
      name: 'Sneha Kulkarni',
      email: 'sneha.resident@ecocycle.in',
      phone: '9845011106',
      area: 'Bengaluru',
      street: 'Sadashivanagar, 8th Cross',
      pincode: '560080',
      points: 240,
      kg: 48,
      month: 2,
    },
    {
      name: 'Vikram Menon',
      email: 'vikram.resident@ecocycle.in',
      phone: '9845011107',
      area: 'Whitefield',
      street: 'Varthur Main Road, Palm Meadows',
      pincode: '560066',
      points: 160,
      kg: 32,
      month: 2,
    },
    {
      name: 'Divya Hegde',
      email: 'divya.resident@ecocycle.in',
      phone: '9845011108',
      area: 'Jayanagar',
      street: '9th Block, East End Main Road',
      pincode: '560069',
      points: 310,
      kg: 62,
      month: 1,
    },
    {
      name: 'Siddharth Joshi',
      email: 'siddharth.resident@ecocycle.in',
      phone: '9845011109',
      area: 'Indiranagar',
      street: 'CMH Road, Lakshmipuram',
      pincode: '560038',
      points: 120,
      kg: 24,
      month: 1,
    },
    {
      name: 'Neha Verma',
      email: 'neha.resident@ecocycle.in',
      phone: '9845011110',
      area: 'Electronic City',
      street: 'Phase 2, Konappana Agrahara',
      pincode: '560100',
      points: 95,
      kg: 19,
      month: 0,
    },
  ];

  const residents = [];
  for (const r of residentProfiles) {
    const doc = await User.create({
      name: r.name,
      email: r.email,
      password: 'Password@123',
      phone: r.phone,
      role: 'resident',
      address: {
        street: r.street,
        area: r.area,
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: r.pincode,
      },
      rewardPoints: r.points,
      totalKgRecycled: r.kg,
      averageRating: 4.8,
      reviewCount: 2,
      isDemo: true,
      createdAt: monthsAgo(r.month, 8),
    });
    residents.push(doc);
  }

  // 3. Collectors & Recycling Companies (5)
  const collectorProfiles = [
    {
      name: 'Rajesh Kumar',
      email: 'rajesh.collector@ecocycle.in',
      phone: '9880022201',
      role: 'collector',
      companyName: 'GreenRoute Pickups Bengaluru',
      area: 'Whitefield',
      street: 'Hoodi Circle, Whitefield',
      pincode: '560048',
      kg: 185,
      month: 5,
    },
    {
      name: 'Suresh Gowda',
      email: 'suresh.collector@ecocycle.in',
      phone: '9880022202',
      role: 'recycling_company',
      companyName: 'Namma CleanCycle Pvt Ltd',
      area: 'Electronic City',
      street: 'Bommasandra Industrial Area',
      pincode: '560099',
      kg: 240,
      month: 4,
    },
    {
      name: 'Kavita Patil',
      email: 'kavita.collector@ecocycle.in',
      phone: '9880022203',
      role: 'collector',
      companyName: 'Indira Eco Scrap Hub',
      area: 'Indiranagar',
      street: 'Domlur Flyover Service Road',
      pincode: '560071',
      kg: 132,
      month: 3,
    },
    {
      name: 'Arjun Malhotra',
      email: 'arjun.collector@ecocycle.in',
      phone: '9880022204',
      role: 'recycling_company',
      companyName: 'Deccan Reclaim Technologies',
      area: 'Jayanagar',
      street: 'Banashankari 2nd Stage',
      pincode: '560070',
      kg: 196,
      month: 2,
    },
    {
      name: 'Manjunath Shetty',
      email: 'manjunath.collector@ecocycle.in',
      phone: '9880022205',
      role: 'collector',
      companyName: 'Marathahalli Scrap & Reuse',
      area: 'Marathahalli',
      street: 'Kundalahalli Gate',
      pincode: '560037',
      kg: 95,
      month: 1,
    },
  ];

  const collectors = [];
  for (const c of collectorProfiles) {
    const doc = await User.create({
      name: c.name,
      email: c.email,
      password: 'Password@123',
      phone: c.phone,
      role: c.role,
      companyName: c.companyName,
      address: {
        street: c.street,
        area: c.area,
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: c.pincode,
      },
      totalKgRecycled: c.kg,
      averageRating: 4.9,
      reviewCount: 3,
      isDemo: true,
      createdAt: monthsAgo(c.month, 10),
    });
    collectors.push(doc);
  }

  // 4. Waste Listings (20)
  const listingSpecs = [
    {
      title: 'Sorted Clear PET Plastic Bottles (22 kg)',
      description:
        'Clean, crushed, and label-free mineral water and beverage PET bottles stored in dry sacks. Ideal for PET flake recycling.',
      category: 'Plastic',
      quantity: 22,
      price: 440,
      location: 'Whitefield',
      sellerIdx: 0,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/plastic.svg',
    },
    {
      title: 'Clean Aluminium Beverage Cans & Scrap',
      description:
        'Compressed aluminium soda cans and clean kitchen aluminium utensils separated from mixed metal.',
      category: 'Metal and Aluminium',
      quantity: 14,
      price: 1540,
      location: 'Indiranagar',
      sellerIdx: 1,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/metal.svg',
    },
    {
      title: 'Corrugated Cardboard Shipping Boxes (35 kg)',
      description:
        'Flattened Amazon/Flipkart shipping cartons and appliance boxes kept moisture-free in covered garage.',
      category: 'Paper and Cardboard',
      quantity: 35,
      price: 490,
      location: 'Electronic City',
      sellerIdx: 2,
      approvalStatus: 'approved',
      listingStatus: 'Requested',
      image: '/demo-images/paper.svg',
    },
    {
      title: 'Old English & Kannada Newspapers Bundle',
      description:
        'Six months of neatly stacked daily newspapers and glossy magazines tied in 5 kg bundles.',
      category: 'Paper and Cardboard',
      quantity: 28,
      price: 420,
      location: 'Jayanagar',
      sellerIdx: 3,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/paper.svg',
    },
    {
      title: 'Retired Office Laptops, Routers & Cables (E-Waste)',
      description:
        'Two non-working laptops (hard drives removed), 3 Wi-Fi routers, old keyboards, and copper charging cables.',
      category: 'Electronic Waste',
      quantity: 11,
      price: 1650,
      location: 'Marathahalli',
      sellerIdx: 4,
      approvalStatus: 'approved',
      listingStatus: 'Scheduled',
      image: '/demo-images/ewaste.svg',
    },
    {
      title: 'Sorted Clear & Amber Glass Bottles (18 kg)',
      description:
        'Washed sauce, olive oil, and beverage glass bottles packed safely in sturdy cardboard dividers.',
      category: 'Glass',
      quantity: 18,
      price: 180,
      location: 'Bengaluru',
      sellerIdx: 5,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/glass.svg',
    },
    {
      title: 'HDPE Detergent & Milk Jugs Lot',
      description:
        'Rinsed high-density polyethylene household containers sorted by color.',
      category: 'Plastic',
      quantity: 16,
      price: 360,
      location: 'Whitefield',
      sellerIdx: 6,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/plastic.svg',
    },
    {
      title: 'Cotton Curtains & Clean Wearable Textiles',
      description:
        'Clean sorted cotton bedsheets, curtains, and denim garments suitable for textile fiber recycling.',
      category: 'Textile and Clothing',
      quantity: 19,
      price: 380,
      location: 'Jayanagar',
      sellerIdx: 7,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/textile.svg',
    },
    {
      title: 'Garden Trimmings & Kitchen Compost Feedstock',
      description:
        'Fresh green garden leaves and vegetable peels bagged separately for vermicomposting units.',
      category: 'Organic Waste',
      quantity: 30,
      price: 150,
      location: 'Indiranagar',
      sellerIdx: 8,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/organic.svg',
    },
    {
      title: 'Used UPS Lead-Acid & Lithium Batteries',
      description:
        'Two retired home inverter/UPS batteries and assorted AA/AAA rechargeable cells for certified disposal.',
      category: 'Used Batteries',
      quantity: 24,
      price: 1920,
      location: 'Electronic City',
      sellerIdx: 9,
      approvalStatus: 'approved',
      listingStatus: 'Requested',
      image: '/demo-images/battery.svg',
    },
    {
      title: 'Mixed PVC Pipes & Plastic Crates',
      description:
        'Leftover rigid PVC plumbing offcuts and two cracked vegetable crates from apartment renovation.',
      category: 'Plastic',
      quantity: 26,
      price: 520,
      location: 'Marathahalli',
      sellerIdx: 4,
      approvalStatus: 'approved',
      listingStatus: 'Completed',
      image: '/demo-images/plastic.svg',
    },
    {
      title: 'Stainless Steel & Brass Kitchen Scrap',
      description:
        'Old steel pressure cooker body, brass fittings, and copper wire trimmings.',
      category: 'Metal and Aluminium',
      quantity: 12,
      price: 1800,
      location: 'Bengaluru',
      sellerIdx: 5,
      approvalStatus: 'approved',
      listingStatus: 'Completed',
      image: '/demo-images/metal.svg',
    },
    {
      title: 'Apartment Society Dry Paper & Archive Files',
      description:
        'Shredded office documents and old notebooks ready for pulping mills.',
      category: 'Paper and Cardboard',
      quantity: 45,
      price: 675,
      location: 'Whitefield',
      sellerIdx: 0,
      approvalStatus: 'approved',
      listingStatus: 'Completed',
      image: '/demo-images/paper.svg',
    },
    {
      title: 'Broken LED Monitors & Printer Unit',
      description:
        'One inkjet printer and two 22-inch LCD monitors for authorized e-waste dismantling.',
      category: 'Electronic Waste',
      quantity: 15,
      price: 1350,
      location: 'Jayanagar',
      sellerIdx: 3,
      approvalStatus: 'approved',
      listingStatus: 'Completed',
      image: '/demo-images/ewaste.svg',
    },
    {
      title: 'Glass Pickle Jars & Beverage Bottles Bulk',
      description:
        'Community kitchen glass jars rinsed and boxed for cullet recycling.',
      category: 'Glass',
      quantity: 25,
      price: 250,
      location: 'Indiranagar',
      sellerIdx: 1,
      approvalStatus: 'approved',
      listingStatus: 'Completed',
      image: '/demo-images/glass.svg',
    },
    {
      title: 'Tetra Pak Cartons & Clean Packaging',
      description:
        'Flattened, rinsed Tetra Pak milk and juice cartons collected over 3 months.',
      category: 'Other Recyclable Materials',
      quantity: 10,
      price: 180,
      location: 'Electronic City',
      sellerIdx: 2,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/other.svg',
    },
    {
      title: 'Aluminium Window Frame Offcuts',
      description:
        'Clean extruded aluminium sections from balcony enclosure work.',
      category: 'Metal and Aluminium',
      quantity: 20,
      price: 2400,
      location: 'Whitefield',
      sellerIdx: 6,
      approvalStatus: 'pending',
      listingStatus: 'Available',
      image: '/demo-images/metal.svg',
    },
    {
      title: 'Used Laptop & Powerbank Batteries',
      description:
        '6 swollen-free retired laptop battery packs and 4 old powerbanks stored safely.',
      category: 'Used Batteries',
      quantity: 5,
      price: 450,
      location: 'Jayanagar',
      sellerIdx: 7,
      approvalStatus: 'pending',
      listingStatus: 'Available',
      image: '/demo-images/battery.svg',
    },
    {
      title: 'Tailoring Cotton & Silk Fabric Cuttings',
      description:
        'Clean post-tailoring cotton and linen scraps sorted in two gunny bags.',
      category: 'Textile and Clothing',
      quantity: 17,
      price: 300,
      location: 'Indiranagar',
      sellerIdx: 8,
      approvalStatus: 'approved',
      listingStatus: 'Available',
      image: '/demo-images/textile.svg',
    },
    {
      title: 'Wood Pallets & Multi-layer Packaging',
      description:
        'Two small untreated pine wood pallets and clean bubble wrap rolls.',
      category: 'Other Recyclable Materials',
      quantity: 21,
      price: 315,
      location: 'Marathahalli',
      sellerIdx: 4,
      approvalStatus: 'pending',
      listingStatus: 'Available',
      image: '/demo-images/other.svg',
    },
  ];

  const listings = [];
  for (let i = 0; i < listingSpecs.length; i += 1) {
    const spec = listingSpecs[i];
    const seller = residents[spec.sellerIdx];
    const doc = await WasteListing.create({
      title: spec.title,
      description: spec.description,
      category: spec.category,
      image: spec.image,
      quantity: spec.quantity,
      price: spec.price,
      location: spec.location,
      fullAddress: `${seller.address.street}, ${spec.location}, Bengaluru - ${seller.address.pincode}`,
      availableDates: [futureDateStr(1), futureDateStr(2), futureDateStr(4)],
      sellerId: seller._id,
      approvalStatus: spec.approvalStatus,
      listingStatus: spec.listingStatus,
      isDemo: true,
      createdAt: monthsAgo(i % 5, 12 + (i % 10)),
    });
    listings.push(doc);
  }

  // 5. Collection Requests (10) & Transactions for Completed ones
  const requestSpecs = [
    {
      listingIdx: 10,
      collectorIdx: 0,
      type: 'Pickup',
      date: futureDateStr(-35),
      slot: '09:00 AM - 12:00 PM',
      status: 'Completed',
      notes: 'Collected PVC pipes from gate security.',
      monthOffset: 5,
    },
    {
      listingIdx: 11,
      collectorIdx: 1,
      type: 'Pickup',
      date: futureDateStr(-28),
      slot: '12:00 PM - 03:00 PM',
      status: 'Completed',
      notes: 'Weighed on digital scale at doorstep.',
      monthOffset: 4,
    },
    {
      listingIdx: 12,
      collectorIdx: 0,
      type: 'Pickup',
      date: futureDateStr(-20),
      slot: '09:00 AM - 12:00 PM',
      status: 'Completed',
      notes: 'Paid via UPI at pickup.',
      monthOffset: 3,
    },
    {
      listingIdx: 13,
      collectorIdx: 3,
      type: 'Drop-off',
      date: futureDateStr(-12),
      slot: '03:00 PM - 06:00 PM',
      status: 'Completed',
      notes: 'Dropped at Banashankari e-waste desk.',
      monthOffset: 2,
    },
    {
      listingIdx: 14,
      collectorIdx: 2,
      type: 'Pickup',
      date: futureDateStr(-5),
      slot: '12:00 PM - 03:00 PM',
      status: 'Completed',
      notes: 'All glass crates handled carefully.',
      monthOffset: 1,
    },
    {
      listingIdx: 4,
      collectorIdx: 3,
      type: 'Pickup',
      date: futureDateStr(1),
      slot: '09:00 AM - 12:00 PM',
      status: 'Scheduled',
      notes: 'Technician bringing e-waste safety boxes.',
      monthOffset: 0,
    },
    {
      listingIdx: 2,
      collectorIdx: 1,
      type: 'Pickup',
      date: futureDateStr(2),
      slot: '03:00 PM - 06:00 PM',
      status: 'Pending',
      notes: 'Can pick up entire 35 kg cardboard lot in one trip.',
      monthOffset: 0,
    },
    {
      listingIdx: 9,
      collectorIdx: 1,
      type: 'Pickup',
      date: futureDateStr(3),
      slot: '12:00 PM - 03:00 PM',
      status: 'Pending',
      notes: 'Certified battery transport van available.',
      monthOffset: 0,
    },
    {
      listingIdx: 0,
      collectorIdx: 0,
      type: 'Pickup',
      date: futureDateStr(2),
      slot: '09:00 AM - 12:00 PM',
      status: 'Accepted',
      notes: 'Will confirm 30 mins before arrival.',
      monthOffset: 0,
      hasIssue: true,
      issueReason: 'Resident requested rescheduling slot from morning to afternoon.',
    },
    {
      listingIdx: 3,
      collectorIdx: 4,
      type: 'Drop-off',
      date: futureDateStr(-2),
      slot: '06:00 PM - 08:00 PM',
      status: 'Cancelled',
      notes: 'Slot conflict, cancelled by collector.',
      monthOffset: 0,
    },
  ];

  const createdRequests = [];
  for (const spec of requestSpecs) {
    const listing = listings[spec.listingIdx];
    const collector = collectors[spec.collectorIdx];
    const reqDoc = await CollectionRequest.create({
      listingId: listing._id,
      sellerId: listing.sellerId,
      collectorId: collector._id,
      collectionType: spec.type,
      scheduledDate: spec.date,
      timeSlot: spec.slot,
      offeredPrice: listing.price,
      notes: spec.notes,
      status: spec.status,
      reportedIssue: spec.hasIssue
        ? { hasIssue: true, reason: spec.issueReason, resolved: false }
        : { hasIssue: false, reason: '', resolved: false },
      isDemo: true,
      createdAt: monthsAgo(spec.monthOffset, 15),
    });
    createdRequests.push(reqDoc);

    if (spec.status === 'Completed') {
      await Transaction.create({
        listingId: listing._id,
        collectionRequestId: reqDoc._id,
        buyerId: collector._id,
        sellerId: listing.sellerId,
        amount: listing.price,
        quantity: listing.quantity,
        paymentMethod: 'UPI',
        paymentStatus: 'Completed',
        isDemo: true,
        createdAt: monthsAgo(spec.monthOffset, 18),
      });
    }
  }

  // Extra historical transactions for smooth monthly analytics curve
  await Transaction.insertMany([
    {
      listingId: listings[0]._id,
      buyerId: collectors[0]._id,
      sellerId: residents[0]._id,
      amount: 640,
      quantity: 32,
      paymentMethod: 'UPI',
      paymentStatus: 'Completed',
      isDemo: true,
      createdAt: monthsAgo(5, 20),
    },
    {
      listingId: listings[1]._id,
      buyerId: collectors[2]._id,
      sellerId: residents[1]._id,
      amount: 1280,
      quantity: 14,
      paymentMethod: 'EcoWallet',
      paymentStatus: 'Completed',
      isDemo: true,
      createdAt: monthsAgo(3, 21),
    },
    {
      listingId: listings[3]._id,
      buyerId: collectors[3]._id,
      sellerId: residents[3]._id,
      amount: 550,
      quantity: 38,
      paymentMethod: 'UPI',
      paymentStatus: 'Completed',
      isDemo: true,
      createdAt: monthsAgo(0, 4),
    },
  ]);

  // 6. Reviews
  await Review.insertMany([
    {
      reviewerId: residents[4]._id,
      reviewedUserId: collectors[0]._id,
      collectionRequestId: createdRequests[0]._id,
      rating: 5,
      comment:
        'Rajesh arrived right on time in Marathahalli, weighed accurately, and paid via UPI immediately.',
      isDemo: true,
    },
    {
      reviewerId: collectors[0]._id,
      reviewedUserId: residents[0]._id,
      collectionRequestId: createdRequests[2]._id,
      rating: 5,
      comment:
        'Paper bundles were cleanly sorted and dry. Seamless pickup from Whitefield!',
      isDemo: true,
    },
    {
      reviewerId: residents[3]._id,
      reviewedUserId: collectors[3]._id,
      collectionRequestId: createdRequests[3]._id,
      rating: 5,
      comment:
        'Deccan Reclaim provided proper e-waste recycling confirmation and great value.',
      isDemo: true,
    },
    {
      reviewerId: residents[1]._id,
      reviewedUserId: collectors[2]._id,
      collectionRequestId: createdRequests[4]._id,
      rating: 4,
      comment: 'Friendly team in Indiranagar, handled glass jars with care.',
      isDemo: true,
    },
  ]);

  // 7. Announcements & Campaigns
  await Announcement.insertMany([
    {
      title: 'Whitefield & Indiranagar Weekend E-Waste Mega Drive',
      description:
        'Certified e-waste recyclers are offering bonus ₹15/kg incentives on retired laptops, monitors, and UPS batteries this Saturday and Sunday.',
      category: 'Drive',
      createdBy: admin._id,
      isDemo: true,
    },
    {
      title: 'EcoPoints Reward Tier Upgrade',
      description:
        'Residents now earn 5 EcoPoints per kilogram recycled. Redeem milestones for Bengaluru metro & organic market partner vouchers.',
      category: 'Milestone',
      createdBy: admin._id,
      isDemo: true,
    },
    {
      title: 'Clean Dry Waste Sorting Guidelines',
      description:
        'Please rinse PET bottles and milk cartons before listing so collectors can offer higher per-kg payouts.',
      category: 'Policy',
      createdBy: admin._id,
      isDemo: true,
    },
  ]);

  await Campaign.insertMany([
    {
      title: 'Zero-Landfill Electronic City Drive',
      description:
        'Apartment communities across Electronic City Phase 1 & 2 uniting to divert 1,000 kg of dry plastic and cardboard.',
      location: 'Electronic City',
      targetKg: 1000,
      collectedKg: 685,
      startDate: futureDateStr(-15),
      endDate: futureDateStr(15),
      status: 'Active',
      isDemo: true,
    },
    {
      title: 'Jayanagar Green Ward Glass & Metal Recovery',
      description:
        'Doorstep weekend pickup drive for glass bottles and aluminium kitchen scrap across Jayanagar Blocks 1-9.',
      location: 'Jayanagar',
      targetKg: 600,
      collectedKg: 430,
      startDate: futureDateStr(-10),
      endDate: futureDateStr(20),
      status: 'Active',
      isDemo: true,
    },
    {
      title: 'Bengaluru Circular Textile Month',
      description:
        'Collecting clean wearable garments and cotton linens for fiber upcycling.',
      location: 'Bengaluru',
      targetKg: 800,
      collectedKg: 210,
      startDate: futureDateStr(5),
      endDate: futureDateStr(35),
      status: 'Upcoming',
      isDemo: true,
    },
  ]);

  await ContactMessage.create({
    name: 'Lakshmi Narayanan',
    email: 'lakshmi.rwa@example.in',
    subject: 'Apartment RWA Partnership in Whitefield',
    message:
      'Our 240-flat residential society near Hope Farm Junction would like to onboard EcoCycle collectors for weekly dry waste pickups.',
    status: 'New',
    isDemo: true,
  });

  // 8. Sample Notifications
  await Notification.insertMany([
    {
      userId: residents[0]._id,
      title: 'Collection Accepted for PET Bottles',
      message:
        'GreenRoute Pickups Bengaluru accepted your Whitefield pickup slot.',
      type: 'collection',
      link: '/dashboard/resident',
    },
    {
      userId: admin._id,
      title: '3 Waste Listings Awaiting Review',
      message:
        'New demo listings in Whitefield, Jayanagar, and Marathahalli are ready for approval.',
      type: 'listing',
      link: '/dashboard/admin',
    },
    {
      userId: collectors[0]._id,
      title: 'New Approved Listings Nearby',
      message:
        'Fresh sorted plastic and aluminium listings are live in Whitefield & Indiranagar.',
      type: 'listing',
      link: '/marketplace',
    },
  ]);

  console.log(
    'EcoCycle Demo Seed Complete: 1 Admin, 10 Residents, 5 Collectors, 20 Listings, 10 Requests.'
  );
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase({ clearExisting: true });
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = seedDatabase;
