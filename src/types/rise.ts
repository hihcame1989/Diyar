export type PropertyType = 'apartment' | 'house' | 'villa' | 'land';
export type ListingCategory = 'rent' | 'sale';
export type PricePeriod = 'night' | 'month' | 'sale';
export type PropertyStatus = 'active' | 'sold' | 'draft';
export type CurrencyCode =
  | 'DZD'
  | 'MAD'
  | 'TND'
  | 'EUR'
  | 'AED'
  | 'SAR'
  | 'TRY'
  | 'GBP'
  | 'USD';
export type ListingPlanId = 'starter' | 'pro' | 'premium';

export interface ListingPlan {
  id: ListingPlanId;
  priceDzd: number;
  durationDays: number;
  maxPhotos: number;
  featured: boolean;
  recommended?: boolean;
  nameFr: string;
  nameAr: string;
  nameEn: string;
  taglineFr: string;
  taglineAr: string;
  taglineEn: string;
  featuresFr: string[];
  featuresAr: string[];
  featuresEn: string[];
}

export type AppRoute =
  | 'splash'
  | 'onboarding'
  | 'auth-choice'
  | 'sign-in'
  | 'register'
  | 'verify-otp'
  | 'profile-setup'
  | 'admin-login'
  | 'admin'
  | 'home'
  | 'search'
  | 'favorites'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'my-listings'
  | 'add-listing'
  | 'support';

export interface AdminMember {
  uid: string;
  email: string;
  createdAt: string;
}

export type PendingAction =
  | { type: 'select-plan'; planId: ListingPlanId; country?: string }
  | { type: 'open-property'; propertyId: string }
  | { type: 'favorite'; propertyId: string }
  | { type: 'explore-map'; country?: string }
  | { type: 'start-listing'; planId?: ListingPlanId };

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string;
  bio: string;
  role: 'buyer' | 'seller' | 'agent';
  suspended?: boolean;
  locationLabel: string;
  locationLat: number;
  locationLng: number;
  preferredTypes: PropertyType[];
  onboardingCompleted: boolean;
  provider: 'email' | 'google';
  emailVerified?: boolean;
  createdAt: string;
}

export interface Agent {
  id: string;
  fullName: string;
  title: string;
  city: string;
  country?: string;
  initials: string;
  accentBg: string;
  phone: string;
  email: string;
  ratingAvg: number;
  reviewCount: number;
  listingCount: number;
}

export interface TopLocation {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  image: string;
  description: string;
}

export interface Amenity {
  id: string;
  code: string;
  label: string;
}

export interface Property {
  id: string;
  ownerId: string | null;
  agentId: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  listingCategory: ListingCategory;
  price: number;
  currency?: CurrencyCode;
  pricePeriod: PricePeriod;
  address: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  status: PropertyStatus;
  isFeatured: boolean;
  planId?: ListingPlanId;
  ratingAvg: number;
  reviewCount: number;
  serviceFee: number;
  amenities: string[]; // amenity codes
  images: string[];
  nearby: { name: string; distance: string }[];
  createdAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string; // 'me' or agent.id
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  agentId: string;
  propertyId?: string;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface AppNotification {
  id: string;
  category: 'promo' | 'booking' | 'message' | 'review' | 'system';
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string; // ISO
}

export interface SavedPaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
  stripeTokenId: string;
}

export interface TransactionRecord {
  id: string;
  reference: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  ownerName: string;
  paymentLabel: string;
  periodLabel: string;
  promoCode: string | null;
  subtotal: number;
  discount: number;
  serviceFee: number;
  total: number;
  status: 'completed' | 'pending';
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  email: string;
  message: string;
  createdAt: string;
  status: 'open' | 'resolved';
}

export interface SearchFilters {
  query: string;
  type: PropertyType | 'all';
  category: ListingCategory | 'all';
  city: string | 'all';
  minPrice: number;
  maxPrice: number;
  minBeds: number;
  minBaths: number;
  amenities: string[];
  radiusKm: number;
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'rating';
}
