export type UserRole = 'resident' | 'collector' | 'recycling_company' | 'admin';

export interface Address {
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  companyName?: string;
  address?: Address;
  profileImage?: string;
  accountStatus: 'active' | 'inactive';
  rewardPoints: number;
  totalKgRecycled: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  isDemo?: boolean;
}

export type WasteCategory =
  | 'Plastic'
  | 'Paper and Cardboard'
  | 'Glass'
  | 'Metal and Aluminium'
  | 'Electronic Waste'
  | 'Textile and Clothing'
  | 'Organic Waste'
  | 'Used Batteries'
  | 'Other Recyclable Materials';

export interface WasteListing {
  _id: string;
  title: string;
  description: string;
  category: WasteCategory;
  image?: string;
  quantity: number;
  price: number;
  location: string;
  fullAddress?: string;
  availableDates: string[];
  sellerId: User | string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  listingStatus: 'Available' | 'Requested' | 'Scheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
  isDemo?: boolean;
  requests?: CollectionRequest[];
}

export type CollectionStatus =
  | 'Pending'
  | 'Accepted'
  | 'Scheduled'
  | 'Picked Up'
  | 'Completed'
  | 'Cancelled';

export interface CollectionRequest {
  _id: string;
  listingId: WasteListing;
  sellerId: User;
  collectorId: User;
  collectionType: 'Pickup' | 'Drop-off';
  scheduledDate: string;
  timeSlot: string;
  offeredPrice?: number;
  notes?: string;
  status: CollectionStatus;
  reportedIssue?: {
    hasIssue: boolean;
    reason: string;
    resolved: boolean;
  };
  createdAt: string;
  isDemo?: boolean;
}

export interface Transaction {
  _id: string;
  listingId: Pick<WasteListing, '_id' | 'title' | 'category' | 'location' | 'image'>;
  buyerId: User;
  sellerId: User;
  amount: number;
  quantity: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Completed' | 'Refunded';
  createdAt: string;
  isDemo?: boolean;
}

export interface Review {
  _id: string;
  reviewerId: User;
  reviewedUserId: string;
  rating: number;
  comment: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface Announcement {
  _id: string;
  title: string;
  description: string;
  category: 'Update' | 'Drive' | 'Policy' | 'Milestone';
  createdAt: string;
  isDemo?: boolean;
}

export interface Campaign {
  _id: string;
  title: string;
  description: string;
  location: string;
  targetKg: number;
  collectedKg: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Upcoming' | 'Completed';
  isDemo?: boolean;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'collection' | 'listing' | 'transaction' | 'announcement' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export const WASTE_CATEGORIES: WasteCategory[] = [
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

export const DEMO_LOCATIONS = [
  'Bengaluru',
  'Whitefield',
  'Electronic City',
  'Indiranagar',
  'Jayanagar',
  'Marathahalli',
];

export const TIME_SLOTS = [
  '09:00 AM - 12:00 PM',
  '12:00 PM - 03:00 PM',
  '03:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
];

export const CATEGORY_DEFAULT_IMAGE: Record<string, string> = {
  Plastic: '/demo-images/plastic.svg',
  'Paper and Cardboard': '/demo-images/paper.svg',
  Glass: '/demo-images/glass.svg',
  'Metal and Aluminium': '/demo-images/metal.svg',
  'Electronic Waste': '/demo-images/ewaste.svg',
  'Textile and Clothing': '/demo-images/textile.svg',
  'Organic Waste': '/demo-images/organic.svg',
  'Used Batteries': '/demo-images/battery.svg',
  'Other Recyclable Materials': '/demo-images/other.svg',
};

export function resolveListingImage(image?: string, category?: string): string {
  if (image && image.trim()) return image;
  return CATEGORY_DEFAULT_IMAGE[category || ''] || '/demo-images/other.svg';
}
