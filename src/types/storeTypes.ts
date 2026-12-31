import { CatalogItem } from '../data/storeCatalog';

export type LanguageCode = 'bn' | 'en';

export interface CartEntry {
  product: CatalogItem;
  size: string;
  color: string;
  quantity: number;
}

export interface StyleProfileState {
  preferredDepartment: 'Women' | 'Men' | 'Both';
  preferredSize: string;
  favoriteColor: string;
  budgetRange: string;
  consentPersonalization: boolean;
}

export type OrderStatus =
  | 'Pending Review'
  | 'Confirmed'
  | 'Packed & Ready'
  | 'Dispatched to Courier'
  | 'Delivered'
  | 'Cancelled';

export interface SessionOrder {
  orderNumber: string;
  date: string;
  timestamp: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  paymentMethod: 'Cash on Delivery' | 'bKash' | 'Nagad';
  orderNote?: string;
  items: CartEntry[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  isGift: boolean;
  giftRecipient?: string;
  giftWrap?: boolean;
  giftMessage?: string;
}

export interface SupportMessage {
  id: number;
  source: 'Contact Rahi' | 'My Account';
  senderName: string;
  senderContact: string;
  type: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export type LogoMode = 'official' | 'custom' | 'wordmark';

export interface MediaGalleryItem {
  id: string;
  label: string;
  url: string;
  addedAt: string;
}

export interface StoreSettings {
  siteName: string;
  siteTagline: string;
  ownerName: string;
  ownerAvatarUrl: string;
  businessLocation: string;
  defaultLanguage: LanguageCode;
  currencySymbol: string;
  deliveryCharge: number;
  freeShippingThreshold: number;
  logoMode: LogoMode;
  customLogoUrl: string;
  announcementEnabled: boolean;
  announcementText: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  collectionWomenImage: string;
  collectionMenImage: string;
  collectionNewArrivalsImage: string;
  collectionOffersImage: string;
  storyKicker: string;
  storyHeadline: string;
  storyBody: string;
  storyImageUrl: string;
  aboutHeadline: string;
  aboutBody1: string;
  aboutBody2: string;
  newsletterKicker: string;
  newsletterHeadline: string;
  newsletterSubcopy: string;
  footerBio: string;
  footerDeliveryNote: string;
  copyrightText: string;
  contactLabel: string;
  contactEmail: string;
  contactPhone: string;
  supportHours: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  showSocialShowcase: boolean;
  accentPrimary: string;
  accentSecondary: string;
  themeCanvasBg: string;
  themeSurfaceBg: string;
  themeBackgroundImageUrl: string;
  mediaLibrary: MediaGalleryItem[];
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface StoreCoupon {
  code: string;
  percentOff: number;
  description: string;
  restrictedEmail?: string;
}

export interface BirthdayProfile {
  fullName: string;
  phone: string;
  month: string;
  day: string;
  year: string;
  consent: boolean;
  locked: boolean;
}

export interface ProductClickRecord {
  productId: number;
  productName: string;
  department: 'Women' | 'Men';
  categoryLabel: string;
  image: string;
  totalClicks: number;
  viewClicks: number;
  quickViewClicks: number;
  addToCartClicks: number;
  lastClickedAt: string;
}

export interface ClickEventLog {
  id: string;
  productId: number;
  productName: string;
  action: 'view' | 'quick_view' | 'add_to_cart';
  timestamp: string;
}
