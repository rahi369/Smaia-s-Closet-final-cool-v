import { LanguageCode, StoreSettings } from '../types/storeTypes';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  siteName: "SAMIA'S CLOSET",
  siteTagline: 'ছেলে ও মেয়েদের ফ্যাশন ও ক্লথিং',
  ownerName: 'Md. Humaun Husen Rahi',
  ownerAvatarUrl: '',
  businessLocation: 'Rajnagar, Moulvibazar, Bangladesh',
  defaultLanguage: 'bn',
  currencySymbol: '৳',
  deliveryCharge: 80,
  freeShippingThreshold: 1500,
  logoMode: 'official',
  customLogoUrl: '',
  announcementEnabled: true,
  announcementText:
    "SAMIA'S CLOSET · রাজনগর, মৌলভীবাজার · স্পেশাল অফার কটন পোলো ৩৫০ টাকা ও মেয়েদের থ্রি-পিস ৫৫০ টাকা",
  heroKicker: "SAMIA'S CLOSET · ছেলে ও মেয়েদের কালেকশন",
  heroHeadline: 'প্রতিদিনের ফ্যাশনে আভিজাত্য ও আরামের নিখুঁত সমন্বয়।',
  heroSubcopy:
    'রাজনগর, মৌলভীবাজার থেকে মোঃ হুমায়ুন হুসেন রাহী পরিচালিত ছেলে ও মেয়েদের প্রিমিয়াম কুর্তি, থ্রি-পিস, পোলো, মার্বেল প্রিন্ট শার্ট ও স্ট্রিটওয়্যার কালেকশন।',
  heroPrimaryCta: 'মেয়েদের কালেকশন',
  heroSecondaryCta: 'ছেলেদের কালেকশন',
  heroImageUrl: '/assets/products/crimson-embroidered-kurti.jpg',
  collectionWomenImage: '/assets/products/floral-three-piece-pink.jpg',
  collectionMenImage: '/assets/products/colorblock-pique-polo.jpg',
  collectionNewArrivalsImage: '/assets/products/born-again-raglan-tee.jpg',
  collectionOffersImage: '/assets/products/striped-black-polo.jpg',
  storyKicker: 'পরিচালনায়: মোঃ হুমায়ুন হুসেন রাহী · রাজনগর, মৌলভীবাজার',
  storyHeadline: 'সাশ্রয়ী মূল্যে মানসম্মত কাপড় ও নিখুঁত সেলাইয়ের প্রতিশ্রুতি।',
  storyBody:
    "রাজনগর, মৌলভীবাজার, বাংলাদেশ থেকে পরিচালিত SAMIA'S CLOSET-এ পাচ্ছেন মেয়েদের এমব্রয়ডারি কুর্তি ও সুতি থ্রি-পিস থেকে শুরু করে ছেলেদের পিকে পোলো, ফুল-স্লিভ অক্সফোর্ড ও মার্বেল শার্ট এবং ড্রপ-শোল্ডার টি-শার্ট।",
  storyImageUrl: '/assets/products/ivory-embroidered-kurti.jpg',
  aboutHeadline: 'নিখুঁত মান, বিশ্বস্ত সেবা ও আধুনিক ফ্যাশনের ঠিকানা',
  aboutBody1:
    "SAMIA'S CLOSET হলো মোঃ হুমায়ুন হুসেন রাহী কর্তৃক প্রতিষ্ঠিত ও পরিচালিত একটি স্বাধীন ছেলে ও মেয়েদের ফ্যাশন হাউজ (রাজনগর, মৌলভীবাজার, বাংলাদেশ)।",
  aboutBody2:
    'আমাদের প্রতিটি পোশাক বাছাই করা হয় আরামদায়ক সুতি ও প্রিমিয়াম ফেব্রিক, নিখুঁত ফিনিশিং এবং দৈনন্দিন ও উৎসবের উপযোগী আধুনিক ডিজাইনকে গুরুত্ব দিয়ে।',
  newsletterKicker: 'সিজনাল আপডেট',
  newsletterHeadline: 'নতুন কালেকশন ও স্পেশাল অফারের খবর সবার আগে পান।',
  newsletterSubcopy: "SAMIA'S CLOSET · রাজনগর, মৌলভীবাজার, বাংলাদেশ।",
  footerBio:
    "মোঃ হুমায়ুন হুসেন রাহী পরিচালিত ছেলে ও মেয়েদের পোশাক ও ফ্যাশন ব্র্যান্ড।",
  footerDeliveryNote: 'সারা বাংলাদেশে হোম ডেলিভারি · ক্যাশ অন ডেলিভারি, বিকাশ ও নগদ সুবিধা',
  copyrightText: "© ২০২৬ SAMIA'S CLOSET। সর্বস্বত্ব সংরক্ষিত।",
  contactLabel: 'রাহীর সাথে সরাসরি যোগাযোগ',
  contactEmail: '',
  contactPhone: '',
  supportHours: '',
  facebookUrl: 'https://www.facebook.com/share/1EJRLV9imd/',
  instagramUrl: 'https://www.instagram.com/shop.with.samia?cnvx=MWVtem5jdzJoNnpyMw==',
  tiktokUrl: 'https://www.tiktok.com/@shop.with.samia?_r=1&_t=ZS-9CYM8WnxsfK',
  showSocialShowcase: true,
  accentPrimary: '#C1155B',
  accentSecondary: '#6BB0A1',
  themeCanvasBg: '#0C0C0E',
  themeSurfaceBg: '#141418',
  themeBackgroundImageUrl: '',
  mediaLibrary: [],
  maintenanceMode: false,
  maintenanceMessage:
    'ওয়েবসাইটের রক্ষণাবেক্ষণ কাজ চলছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
};

export interface UiStrings {
  nav: {
    home: string;
    shop: string;
    men: string;
    women: string;
    newArrivals: string;
    bestSellers: string;
    specialOffers: string;
    about: string;
    contact: string;
    myAccount: string;
    wishlist: string;
    cart: string;
    ownerPortal: string;
    deliverables: string;
  };
  actions: {
    search: string;
    addToCart: string;
    quickView: string;
    selectOptions: string;
    viewAll: string;
    continueShopping: string;
    proceedCheckout: string;
    placeOrder: string;
    subscribe: string;
    remove: string;
    apply: string;
    close: string;
    exploreShop: string;
  };
  sections: {
    curatedDepartments: string;
    shopByCollection: string;
    selectedForYou: string;
    aboutHouse: string;
    ownerLabel: string;
    locationLabel: string;
    focusLabel: string;
    focusValue: string;
    wishlistTitle: string;
    cartTitle: string;
    checkoutTitle: string;
    orderSummary: string;
    emptyCart: string;
    emptyWishlist: string;
    noProductsFound: string;
  };
  checkout: {
    customerDetails: string;
    fullName: string;
    phoneNumber: string;
    address: string;
    city: string;
    paymentMethod: string;
    orderNote: string;
    subtotal: string;
    deliveryFee: string;
    free: string;
    total: string;
    confirmedTitle: string;
    confirmedNote: string;
  };
}

export const UI_COPY: Record<LanguageCode, UiStrings> = {
  bn: {
    nav: {
      home: 'হোম',
      shop: 'সব প্রোডাক্ট (Shop)',
      men: 'ছেলেদের কালেকশন',
      women: 'মেয়েদের কালেকশন',
      newArrivals: 'নতুন কালেকশন',
      bestSellers: 'জনপ্রিয় পোশাক',
      specialOffers: 'স্পেশাল অফার',
      about: 'আমাদের সম্পর্কে',
      contact: 'রাহীর সাথে যোগাযোগ',
      myAccount: 'আমার অ্যাকাউন্ট',
      wishlist: 'পছন্দের তালিকা',
      cart: 'শপিং ব্যাগ',
      ownerPortal: 'অ্যাডমিন প্যানেল (Owner)',
      deliverables: 'থিম ও প্লাগইন জিপ',
    },
    actions: {
      search: 'খুঁজুন',
      addToCart: 'ব্যাগে যোগ করুন',
      quickView: 'দ্রুত দেখুন',
      selectOptions: 'বিস্তারিত দেখুন',
      viewAll: 'সবগুলো দেখুন',
      continueShopping: 'শপিং চালিয়ে যান',
      proceedCheckout: 'অর্ডার কনফার্ম করুন',
      placeOrder: 'অর্ডার সম্পন্ন করুন',
      subscribe: 'সাবস্ক্রাইব',
      remove: 'বাদ দিন',
      apply: 'প্রয়োগ করুন',
      close: 'বন্ধ করুন',
      exploreShop: 'কালেকশন দেখুন',
    },
    sections: {
      curatedDepartments: 'পছন্দমতো বিভাগ',
      shopByCollection: 'কালেকশন অনুযায়ী দেখুন',
      selectedForYou: 'আপনার স্টাইল অনুযায়ী বাছাই',
      aboutHouse: 'আমাদের ফ্যাশন হাউজ সম্পর্কে',
      ownerLabel: 'স্বত্বাধিকারী',
      locationLabel: 'অবস্থান',
      focusLabel: 'ক্যাটাগরি',
      focusValue: 'ছেলে ও মেয়েদের আধুনিক পোশাক ও ফ্যাশন',
      wishlistTitle: 'পছন্দের তালিকা (Wishlist)',
      cartTitle: 'আপনার শপিং ব্যাগ',
      checkoutTitle: 'ডেলিভারি তথ্য ও অর্ডার কনফার্মেশন',
      orderSummary: 'অর্ডারের বিবরণ',
      emptyCart: 'আপনার শপিং ব্যাগ এখন খালি।',
      emptyWishlist: 'পছন্দের তালিকায় এখনো কোনো পোশাক যোগ করা হয়নি।',
      noProductsFound: 'এই বিভাগে বর্তমানে কোনো প্রোডাক্ট পাওয়া যায়নি।',
    },
    checkout: {
      customerDetails: 'ক্রেতার নাম ও ডেলিভারি ঠিকানা',
      fullName: 'পূর্ণ নাম',
      phoneNumber: 'মোবাইল নম্বর',
      address: 'সম্পূর্ণ ঠিকানা (বাসা/রোড/এলাকা)',
      city: 'জেলা / থানা',
      paymentMethod: 'পেমেন্ট মাধ্যম',
      orderNote: 'অতিরিক্ত নির্দেশনা (ঐচ্ছিক)',
      subtotal: 'সাবটোটাল',
      deliveryFee: 'ডেলিভারি চার্জ',
      free: 'ফ্রি',
      total: 'সর্বমোট মূল্য',
      confirmedTitle: 'অর্ডার সফলভাবে গৃহীত হয়েছে',
      confirmedNote:
        'আপনার অর্ডার সরাসরি অ্যাডমিন প্যানেলে পাঠানো হয়েছে। মোঃ হুমায়ুন হুসেন রাহী শীঘ্রই যাচাই করে কনফার্ম করবেন।',
    },
  },
  en: {
    nav: {
      home: 'Home',
      shop: 'Shop All',
      men: "Men's Collection",
      women: "Women's Collection",
      newArrivals: 'New Arrivals',
      bestSellers: 'Best Sellers',
      specialOffers: 'Special Offers',
      about: "About SAMIA'S CLOSET",
      contact: 'Contact Rahi',
      myAccount: 'My Account',
      wishlist: 'Wishlist',
      cart: 'Cart',
      ownerPortal: 'Owner Admin Panel',
      deliverables: 'Theme & Plugin ZIPs',
    },
    actions: {
      search: 'Search',
      addToCart: 'Add to Cart',
      quickView: 'Quick View',
      selectOptions: 'Select Options',
      viewAll: 'View Full Shop',
      continueShopping: 'Continue Shopping',
      proceedCheckout: 'Proceed to Checkout',
      placeOrder: 'Place Order',
      subscribe: 'Subscribe',
      remove: 'Remove',
      apply: 'Apply',
      close: 'Close',
      exploreShop: 'Explore Shop',
    },
    sections: {
      curatedDepartments: 'Curated Departments',
      shopByCollection: 'Shop by Collection',
      selectedForYou: 'Selected for You',
      aboutHouse: "About SAMIA'S CLOSET",
      ownerLabel: 'Owner',
      locationLabel: 'Location',
      focusLabel: 'Focus',
      focusValue: "Men's and Women's Clothing & Fashion",
      wishlistTitle: 'Wishlist',
      cartTitle: 'Shopping Cart',
      checkoutTitle: 'Delivery & Order Confirmation',
      orderSummary: 'Order Summary',
      emptyCart: 'Your shopping cart is currently empty.',
      emptyWishlist: 'Your wishlist is currently empty.',
      noProductsFound: 'No garments are currently listed in this collection.',
    },
    checkout: {
      customerDetails: 'Customer & Delivery Details',
      fullName: 'Full Name',
      phoneNumber: 'Phone Number',
      address: 'Full Delivery Address',
      city: 'District / City',
      paymentMethod: 'Payment Method',
      orderNote: 'Order Note (Optional)',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery Charge',
      free: 'Free',
      total: 'Total Payable',
      confirmedTitle: 'Order Confirmed',
      confirmedNote:
        'Your order has been sent directly to the Admin Panel for review by Md. Humaun Husen Rahi.',
    },
  },
};
