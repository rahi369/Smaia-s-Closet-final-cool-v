import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  Search,
  User,
  Heart,
  Menu,
  X,
  ArrowRight,
  Check,
  Eye,
  MapPin,
  Trash2,
  Plus,
  Minus,
  Globe,
  ShieldAlert,
} from 'lucide-react';
import {
  CatalogItem,
  INITIAL_PRODUCTS,
} from './data/storeCatalog';
import { DEFAULT_STORE_SETTINGS, UI_COPY } from './data/translations';
import { CartDrawer, SearchOverlay } from './components/StorefrontModals';
import { BrandLogo } from './components/BrandLogo';
import { AdminAuthGate } from './components/AdminAuthGate';
import { SocialIconRow, SocialShowcase } from './components/SocialLinks';

const ThemePackageStudio = lazy(() =>
  import('./components/ThemePackageStudio').then((m) => ({ default: m.ThemePackageStudio }))
);
const CustomerAccountPortal = lazy(() =>
  import('./components/CustomerAccountPortal').then((m) => ({ default: m.CustomerAccountPortal }))
);
const OwnerControlCenter = lazy(() =>
  import('./components/OwnerControlCenter').then((m) => ({ default: m.OwnerControlCenter }))
);
import {
  BirthdayProfile,
  CartEntry,
  ClickEventLog,
  LanguageCode,
  OrderStatus,
  ProductClickRecord,
  SessionOrder,
  StoreCoupon,
  StoreSettings,
  StyleProfileState,
  SupportMessage,
} from './types/storeTypes';

const STORAGE_KEYS = {
  products: 'sc_products_v2',
  settings: 'sc_store_settings_v2',
  orders: 'sc_orders_v2',
  clickStats: 'sc_click_stats_v2',
  clickEvents: 'sc_click_events_v2',
  lang: 'sc_lang_v2',
  wishlist: 'sc_wishlist_v2',
  cart: 'sc_cart_v2',
  coupons: 'sc_coupons_v2',
  support: 'sc_support_v2',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

function readArrayStorage<T>(key: string, fallback: T[] = []): T[] {
  const parsed = readJsonStorage<unknown>(key, fallback);
  return Array.isArray(parsed) ? (parsed as T[]) : fallback;
}

function sanitizeStoreSettings(raw: unknown): StoreSettings {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return DEFAULT_STORE_SETTINGS;
  }
  const candidate = raw as Record<string, unknown>;
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(DEFAULT_STORE_SETTINGS)) {
    const incoming = candidate[k];
    if (typeof v === 'string') {
      cleaned[k] = typeof incoming === 'string' ? incoming : v;
    } else if (typeof v === 'number') {
      cleaned[k] = typeof incoming === 'number' && Number.isFinite(incoming) ? incoming : v;
    } else if (typeof v === 'boolean') {
      cleaned[k] = typeof incoming === 'boolean' ? incoming : v;
    } else if (Array.isArray(v)) {
      cleaned[k] = Array.isArray(incoming) ? incoming : v;
    }
  }
  const result = cleaned as unknown as StoreSettings;
  if (result.defaultLanguage !== 'bn' && result.defaultLanguage !== 'en') {
    result.defaultLanguage = DEFAULT_STORE_SETTINGS.defaultLanguage;
  }
  if (result.logoMode !== 'official' && result.logoMode !== 'custom' && result.logoMode !== 'wordmark') {
    result.logoMode = DEFAULT_STORE_SETTINGS.logoMode;
  }
  return result;
}

function sanitizeProducts(raw: unknown): CatalogItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return INITIAL_PRODUCTS;
  const valid = raw.filter(
    (item): item is CatalogItem =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as CatalogItem).id === 'number' &&
      typeof (item as CatalogItem).name === 'string' &&
      typeof (item as CatalogItem).price === 'number' &&
      Array.isArray((item as CatalogItem).sizes) &&
      Array.isArray((item as CatalogItem).colors)
  );
  return valid.length > 0 ? valid : INITIAL_PRODUCTS;
}

function writeJsonStorage(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

type RouteMatch =
  | { view: 'home' }
  | { view: 'shop' }
  | { view: 'men' }
  | { view: 'women' }
  | { view: 'new-arrivals' }
  | { view: 'best-sellers' }
  | { view: 'special-offers' }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'account' }
  | { view: 'wishlist' }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'owner' }
  | { view: 'deliverables' }
  | { view: 'product'; slug: string };

function normalizePath(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function parseRoute(pathname: string): RouteMatch {
  const p = normalizePath(pathname);
  if (p === '/') return { view: 'home' };
  if (p === '/shop') return { view: 'shop' };
  if (p === '/collections/men') return { view: 'men' };
  if (p === '/collections/women') return { view: 'women' };
  if (p === '/new-arrivals') return { view: 'new-arrivals' };
  if (p === '/best-sellers') return { view: 'best-sellers' };
  if (p === '/special-offers') return { view: 'special-offers' };
  if (p === '/about') return { view: 'about' };
  if (p === '/contact') return { view: 'contact' };
  if (p === '/my-account') return { view: 'account' };
  if (p === '/wishlist') return { view: 'wishlist' };
  if (p === '/cart') return { view: 'cart' };
  if (p === '/checkout') return { view: 'checkout' };
  if (p === '/admin-portal') return { view: 'owner' };
  if (p === '/deliverables') return { view: 'deliverables' };
  if (p.startsWith('/product/')) {
    return { view: 'product', slug: p.replace('/product/', '') };
  }
  return { view: 'home' };
}

function getPageTitle(
  route: RouteMatch,
  siteName: string,
  lang: LanguageCode,
  product?: CatalogItem
): string {
  const t = UI_COPY[lang];
  switch (route.view) {
    case 'shop':
      return `${t.nav.shop} — ${siteName}`;
    case 'men':
      return `${t.nav.men} — ${siteName}`;
    case 'women':
      return `${t.nav.women} — ${siteName}`;
    case 'new-arrivals':
      return `${t.nav.newArrivals} — ${siteName}`;
    case 'best-sellers':
      return `${t.nav.bestSellers} — ${siteName}`;
    case 'special-offers':
      return `${t.nav.specialOffers} — ${siteName}`;
    case 'about':
      return `${t.nav.about} — ${siteName}`;
    case 'contact':
      return `${t.nav.contact} — ${siteName}`;
    case 'account':
      return `${t.nav.myAccount} — ${siteName}`;
    case 'wishlist':
      return `${t.nav.wishlist} — ${siteName}`;
    case 'cart':
      return `${t.nav.cart} — ${siteName}`;
    case 'checkout':
      return `${t.sections.checkoutTitle} — ${siteName}`;
    case 'owner':
      return `${t.nav.ownerPortal} — ${siteName}`;
    case 'deliverables':
      return `${t.nav.deliverables} — ${siteName}`;
    case 'product': {
      const pName = lang === 'bn' && product?.nameBn ? product.nameBn : product?.name || 'Garment';
      return `${pName} — ${siteName}`;
    }
    default:
      return lang === 'bn'
        ? `${siteName} — ছেলে ও মেয়েদের ফ্যাশন ও ক্লথিং`
        : `${siteName} — Men's & Women's Fashion`;
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  // Full Admin-Controlled Website Settings & Product Catalog
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    sanitizeStoreSettings(readJsonStorage<unknown>(STORAGE_KEYS.settings, null))
  );

  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = readJsonStorage<LanguageCode | null>(STORAGE_KEYS.lang, null);
    if (saved === 'bn' || saved === 'en') return saved;
    return storeSettings.defaultLanguage || 'bn';
  });

  const [products, setProducts] = useState<CatalogItem[]>(() =>
    sanitizeProducts(readArrayStorage<unknown>(STORAGE_KEYS.products, INITIAL_PRODUCTS))
  );

  // Live Customer Product Click Analytics (stored & ranked in Owner Admin Panel)
  const [clickStats, setClickStats] = useState<ProductClickRecord[]>(() =>
    readArrayStorage<ProductClickRecord>(STORAGE_KEYS.clickStats, [])
  );
  const [clickEvents, setClickEvents] = useState<ClickEventLog[]>(() =>
    readArrayStorage<ClickEventLog>(STORAGE_KEYS.clickEvents, [])
  );

  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  // Shop filtering state
  const [shopDeptFilter, setShopDeptFilter] = useState<'All' | 'Women' | 'Men'>('All');
  const [shopCollectionFilter, setShopCollectionFilter] = useState<
    'All' | 'New Arrivals' | 'Best Sellers' | 'Signature'
  >('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  // PDP & Quick View state
  const [selectedSize, setSelectedSize] = useState<string>(products[0]?.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(
    products[0]?.colors[0]?.name || 'Default'
  );
  const [pdpQuantity, setPdpQuantity] = useState<number>(1);
  const [quickViewProduct, setQuickViewProduct] = useState<CatalogItem | null>(null);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>([]);

  // Customer Style Profile (starts unconsented; no fake user preset)
  const [styleProfile, setStyleProfile] = useState<StyleProfileState>({
    preferredDepartment: 'Women',
    preferredSize: 'M',
    favoriteColor: 'Crimson & Ivory',
    budgetRange: 'Standard Range',
    consentPersonalization: false,
  });

  // Cart, Wishlist, Coupons, Orders, Support
  const [cart, setCart] = useState<CartEntry[]>(() =>
    readArrayStorage<CartEntry>(STORAGE_KEYS.cart, []).filter(
      (entry) =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        Boolean(entry.product) &&
        typeof entry.product.price === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0
    )
  );
  const [wishlistIds, setWishlistIds] = useState<number[]>(() =>
    readArrayStorage<number>(STORAGE_KEYS.wishlist, []).filter((id) => typeof id === 'number')
  );
  const [coupons, setCoupons] = useState<StoreCoupon[]>(() =>
    readArrayStorage<StoreCoupon>(STORAGE_KEYS.coupons, []).filter(
      (c) => Boolean(c) && typeof c.code === 'string' && typeof c.percentOff === 'number'
    )
  );
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(null);
  const [cartVoucherInput, setCartVoucherInput] = useState('');
  const [cartVoucherError, setCartVoucherError] = useState('');

  const [sessionOrders, setSessionOrders] = useState<SessionOrder[]>(() =>
    readArrayStorage<SessionOrder>(STORAGE_KEYS.orders, []).filter(
      (o) =>
        Boolean(o) &&
        typeof o.orderNumber === 'string' &&
        Array.isArray(o.items) &&
        typeof o.total === 'number'
    )
  );
  const [lastOrder, setLastOrder] = useState<SessionOrder | null>(null);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>(() =>
    readArrayStorage<SupportMessage>(STORAGE_KEYS.support, []).filter(
      (m) => Boolean(m) && typeof m.id === 'number'
    )
  );
  const [birthdayProfile, setBirthdayProfile] = useState<BirthdayProfile | null>(null);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterNotice, setNewsletterNotice] = useState('');

  // Direct Contact form state
  const [contactName, setContactName] = useState('');
  const [contactReplyEmail, setContactReplyEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmittedNotice, setContactSubmittedNotice] = useState('');

  // Clean Checkout Form State (routes straight to Owner Admin Panel)
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutCity, setCheckoutCity] = useState('');
  const [checkoutPayment, setCheckoutPayment] = useState<'Cash on Delivery' | 'bKash' | 'Nagad'>(
    'Cash on Delivery'
  );
  const [checkoutNote, setCheckoutNote] = useState('');
  const [isGift, setIsGift] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  // Persist states cleanly to localStorage
  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.settings, storeSettings);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--sc-canvas-bg', storeSettings.themeCanvasBg || '#111111');
      root.style.setProperty('--sc-surface-bg', storeSettings.themeSurfaceBg || '#18181B');
      root.style.setProperty('--sc-accent-primary', storeSettings.accentPrimary || '#C1155B');
      root.style.setProperty('--sc-accent-secondary', storeSettings.accentSecondary || '#6BB0A1');
    }
  }, [storeSettings]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.orders, sessionOrders);
  }, [sessionOrders]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.clickStats, clickStats);
  }, [clickStats]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.clickEvents, clickEvents);
  }, [clickEvents]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.lang, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.wishlist, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.coupons, coupons);
  }, [coupons]);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.support, supportMessages);
  }, [supportMessages]);

  const route = useMemo(() => parseRoute(currentPath), [currentPath]);
  const t = UI_COPY[lang];
  const currency = storeSettings.currencySymbol || '৳';

  const activeProduct = useMemo(() => {
    if (route.view === 'product') {
      return products.find((item) => item.slug === route.slug) || products[0];
    }
    return products[0];
  }, [route, products]);

  useEffect(() => {
    if (!activeProduct) return;
    if (!activeProduct.sizes.includes(selectedSize)) {
      setSelectedSize(activeProduct.sizes[0] || 'Free Size');
    }
    if (!activeProduct.colors.some((c) => c.name === selectedColor)) {
      setSelectedColor(activeProduct.colors[0]?.name || 'Standard');
    }
  }, [activeProduct, selectedSize, selectedColor]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setDrawerOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = getPageTitle(route, storeSettings.siteName, lang, activeProduct);
  }, [route, storeSettings.siteName, lang, activeProduct]);

  // Keep canonical and indexing directives accurate for each client-side route.
  useEffect(() => {
    const canonicalUrl = `https://saamiascloset.vercel.app${currentPath === '/' ? '/' : currentPath}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const privateViews = ['account', 'wishlist', 'cart', 'checkout', 'owner', 'deliverables'];
    const shouldNoIndex = privateViews.includes(route.view);
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = shouldNoIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
  }, [currentPath, route]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setBagOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Hard-lock the underlying storefront while the left navigation menu is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (drawerOpen) {
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      const prevBodyTouchAction = document.body.style.touchAction;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
        document.body.style.touchAction = prevBodyTouchAction;
      };
    }
  }, [drawerOpen]);

  const primaryDrawerLinks = useMemo(
    () => [
      { label: t.nav.home, path: '/' },
      { label: t.nav.shop, path: '/shop' },
      { label: t.nav.women, path: '/collections/women' },
      { label: t.nav.men, path: '/collections/men' },
      { label: t.nav.newArrivals, path: '/new-arrivals' },
      { label: t.nav.bestSellers, path: '/best-sellers' },
      { label: t.nav.specialOffers, path: '/special-offers' },
      { label: t.nav.about, path: '/about' },
      { label: storeSettings.contactLabel || t.nav.contact, path: '/contact' },
      { label: t.nav.myAccount, path: '/my-account' },
      { label: t.nav.wishlist, path: '/wishlist' },
      { label: t.nav.cart, path: '/cart' },
    ],
    [t, storeSettings.contactLabel]
  );

  function getDisplayProductName(item: CatalogItem): string {
    return lang === 'bn' && item.nameBn ? item.nameBn : item.name;
  }

  function trackProductClick(
    item: CatalogItem,
    action: 'view' | 'quick_view' | 'add_to_cart'
  ) {
    const nowLabel = new Date().toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const displayName = lang === 'bn' && item.nameBn ? item.nameBn : item.name;

    setClickStats((prev) => {
      const existing = prev.find((r) => r.productId === item.id);
      if (existing) {
        return prev.map((r) =>
          r.productId === item.id
            ? {
                ...r,
                productName: displayName,
                image: item.image,
                categoryLabel: item.categoryLabel,
                totalClicks: r.totalClicks + 1,
                viewClicks: r.viewClicks + (action === 'view' ? 1 : 0),
                quickViewClicks: r.quickViewClicks + (action === 'quick_view' ? 1 : 0),
                addToCartClicks: r.addToCartClicks + (action === 'add_to_cart' ? 1 : 0),
                lastClickedAt: nowLabel,
              }
            : r
        );
      }
      return [
        ...prev,
        {
          productId: item.id,
          productName: displayName,
          department: item.department,
          categoryLabel: item.categoryLabel,
          image: item.image,
          totalClicks: 1,
          viewClicks: action === 'view' ? 1 : 0,
          quickViewClicks: action === 'quick_view' ? 1 : 0,
          addToCartClicks: action === 'add_to_cart' ? 1 : 0,
          lastClickedAt: nowLabel,
        },
      ];
    });

    setClickEvents((prev) =>
      [
        {
          id: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: item.id,
          productName: displayName,
          action,
          timestamp: nowLabel,
        },
        ...prev,
      ].slice(0, 60)
    );
  }

  function navigate(targetPath: string) {
    const normalized = normalizePath(targetPath);
    if (normalized !== currentPath) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
    }
    setDrawerOpen(false);
    setBagOpen(false);
    setSearchOpen(false);
    setLastOrder(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLinkClick(e: React.MouseEvent<HTMLAnchorElement>, path: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(path);
  }

  function openProduct(item: CatalogItem) {
    trackProductClick(item, 'view');
    setSelectedSize(item.sizes[1] || item.sizes[0] || 'Free Size');
    setSelectedColor(item.colors[0]?.name || 'Standard');
    setPdpQuantity(1);
    setRecentlyViewedIds((prev) => [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 4));
    navigate(`/product/${item.slug}`);
  }

  function handleQuickView(item: CatalogItem) {
    trackProductClick(item, 'quick_view');
    setQuickViewProduct(item);
  }

  function addToBag(product: CatalogItem, size: string, color: string, quantity = 1) {
    trackProductClick(product, 'add_to_cart');
    setCart((prev) => {
      const idx = prev.findIndex(
        (entry) =>
          entry.product.id === product.id && entry.size === size && entry.color === color
      );
      if (idx >= 0) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, quantity: entry.quantity + quantity } : entry
        );
      }
      return [...prev, { product, size, color, quantity }];
    });
    setBagOpen(true);
  }

  function updateCartQuantity(index: number, delta: number) {
    setCart((prev) =>
      prev
        .map((entry, i) =>
          i === index ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }

  function removeCartItem(index: number) {
    setCart((prev) => prev.filter((_, i) => i !== index));
  }

  function toggleWishlist(id: number) {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleCreateSupportMessage(
    payload: Omit<SupportMessage, 'id' | 'status' | 'createdAt'>
  ) {
    setSupportMessages((prev) => [
      {
        ...payload,
        id: Math.max(0, ...prev.map((m) => m.id)) + 1,
        status:
          lang === 'bn'
            ? `প্রাপ্ত · ${storeSettings.ownerName}-এর পর্যালোচনাধীন`
            : `Received · Awaiting Review by ${storeSettings.ownerName}`,
        createdAt: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
      ...prev,
    ]);
  }

  function handleContactFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactMessage.trim()) return;
    handleCreateSupportMessage({
      source: 'Contact Rahi',
      senderName: contactName.trim(),
      senderContact: contactReplyEmail.trim(),
      type: 'Direct Inquiry',
      subject: contactSubject.trim() || `Direct Inquiry to ${storeSettings.siteName}`,
      message: contactMessage.trim(),
    });
    setContactSubmittedNotice(
      lang === 'bn'
        ? `আপনার বার্তা সরাসরি ${storeSettings.ownerName}-এর কাছে পৌঁছেছে।`
        : `Your message has been delivered to ${storeSettings.ownerName}.`
    );
    setContactName('');
    setContactReplyEmail('');
    setContactSubject('');
    setContactMessage('');
  }

  function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      setNewsletterNotice(
        lang === 'bn' ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা দিন।' : 'Please enter a valid email address.'
      );
      return;
    }
    setNewsletterNotice(
      lang === 'bn'
        ? `${storeSettings.siteName}-এর আপডেট তালিকায় যুক্ত হয়েছেন।`
        : `Subscribed to ${storeSettings.siteName} dispatches.`
    );
    setNewsletterEmail('');
  }

  function handleApplyCartVoucher(e: React.FormEvent) {
    e.preventDefault();
    const code = cartVoucherInput.trim().toUpperCase();
    if (!code) return;
    const match = coupons.find((c) => c.code.toUpperCase() === code);
    if (match) {
      setAppliedCoupon(match);
      setCartVoucherError('');
    } else {
      setCartVoucherError(
        coupons.length === 0
          ? lang === 'bn'
            ? 'বর্তমানে কোনো অ্যাক্টিভ ভাউচার নেই।'
            : 'No active vouchers currently configured.'
          : lang === 'bn'
            ? 'ভাউচার কোডটি সঠিক নয়।'
            : 'Voucher code not recognized.'
      );
    }
  }

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (item.product.salePrice ?? item.product.price) * item.quantity,
    0
  );
  const cartDiscount = appliedCoupon
    ? Math.round(cartSubtotal * (appliedCoupon.percentOff / 100))
    : 0;
  const cartAfterDiscount = Math.max(0, cartSubtotal - cartDiscount);
  const cartDeliveryFee =
    cart.length === 0
      ? 0
      : storeSettings.freeShippingThreshold > 0 &&
          cartAfterDiscount >= storeSettings.freeShippingThreshold
        ? 0
        : storeSettings.deliveryCharge;
  const cartNetTotal = cartAfterDiscount + cartDeliveryFee;

  function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    const nextNum = `SC-${new Date().getFullYear()}-${String(sessionOrders.length + 1).padStart(3, '0')}`;
    const created: SessionOrder = {
      orderNumber: nextNum,
      date: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      timestamp: new Date().toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: checkoutName.trim(),
      customerPhone: checkoutPhone.trim(),
      deliveryAddress: checkoutAddress.trim(),
      city: checkoutCity.trim(),
      paymentMethod: checkoutPayment,
      orderNote: checkoutNote.trim() || undefined,
      items: cart,
      subtotal: cartSubtotal,
      deliveryFee: cartDeliveryFee,
      discount: cartDiscount,
      total: cartNetTotal,
      status: 'Pending Review',
      isGift,
      giftRecipient: isGift ? giftRecipient.trim() : undefined,
      giftWrap: isGift ? giftWrap : false,
      giftMessage: isGift ? giftMessage.trim() : undefined,
    };
    setSessionOrders((prev) => [created, ...prev]);
    setLastOrder(created);
    setCart([]);
    setAppliedCoupon(null);
    setCheckoutNote('');
  }

  function handleUpdateOrderStatus(orderNumber: string, status: OrderStatus) {
    setSessionOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
  }

  function handleAddProduct(item: CatalogItem) {
    setProducts((prev) => [item, ...prev]);
  }

  function handleUpdateProduct(item: CatalogItem) {
    setProducts((prev) => prev.map((p) => (p.id === item.id ? item : p)));
  }

  function handleDeleteProduct(id: number) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setWishlistIds((prev) => prev.filter((wid) => wid !== id));
  }

  const personalizedPicks = useMemo(() => {
    if (!styleProfile.consentPersonalization) return [];
    const matches = products.filter((item) => {
      if (styleProfile.preferredDepartment === 'Both') return true;
      return item.department === styleProfile.preferredDepartment;
    });
    return matches.slice(0, 3);
  }, [styleProfile, products]);

  const homeFeaturedProducts = useMemo(() => products.slice(0, 8), [products]);

  const completeTheLookItems = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter((item) => item.id !== activeProduct.id && item.department === activeProduct.department)
      .slice(0, 3);
  }, [activeProduct, products]);

  const catalogForRoute = useMemo(() => {
    let base = products;
    if (route.view === 'men') {
      base = base.filter((i) => i.department === 'Men');
    } else if (route.view === 'women') {
      base = base.filter((i) => i.department === 'Women');
    } else if (route.view === 'new-arrivals') {
      base = base.filter((i) => i.collection === 'New Arrivals');
    } else if (route.view === 'best-sellers') {
      base = base.filter((i) => i.collection === 'Best Sellers');
    } else if (route.view === 'special-offers') {
      base = base.filter((i) => typeof i.salePrice === 'number');
    } else if (route.view === 'shop') {
      base = base.filter((item) => {
        if (shopDeptFilter !== 'All' && item.department !== shopDeptFilter) return false;
        if (shopCollectionFilter !== 'All' && item.collection !== shopCollectionFilter)
          return false;
        return true;
      });
    }

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    }
    if (sortBy === 'price-desc') {
      return [...base].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    }
    return base;
  }, [products, route.view, shopDeptFilter, shopCollectionFilter, sortBy]);

  const isCatalogView =
    route.view === 'shop' ||
    route.view === 'men' ||
    route.view === 'women' ||
    route.view === 'new-arrivals' ||
    route.view === 'best-sellers' ||
    route.view === 'special-offers';

  const catalogHeading =
    route.view === 'men'
      ? t.nav.men
      : route.view === 'women'
        ? t.nav.women
        : route.view === 'new-arrivals'
          ? t.nav.newArrivals
          : route.view === 'best-sellers'
            ? t.nav.bestSellers
            : route.view === 'special-offers'
              ? t.nav.specialOffers
              : t.nav.shop;

  const catalogEyebrow =
    route.view === 'special-offers'
      ? `${storeSettings.siteName} · ${t.nav.specialOffers}`
      : `${storeSettings.siteName} · ${storeSettings.siteTagline}`;

  const wishlistProducts = useMemo(
    () => products.filter((item) => wishlistIds.includes(item.id)),
    [products, wishlistIds]
  );

  // Maintenance gate when enabled (Owner Portal remains accessible)
  const showMaintenanceGate = storeSettings.maintenanceMode && route.view !== 'owner';

  const displayOwnerLabel = lang === 'bn' ? 'ওনার' : 'Owner';
  const displayOwnerName =
    lang === 'bn' && storeSettings.ownerName === 'Md. Humaun Husen Rahi'
      ? 'এমডি হুমায়ুন হোসেন রাহি'
      : storeSettings.ownerName;
  const displayLocation =
    lang === 'bn' && storeSettings.businessLocation === 'Rajnagar, Moulvibazar, Bangladesh'
      ? 'রাজনগর, মৌলভীবাজার, বাংলাদেশ'
      : storeSettings.businessLocation;

  return (
    <div
      className="min-h-screen flex flex-col bg-[#0C0C0E] text-[#F4F3EE]"
      style={{
        backgroundColor: storeSettings.themeCanvasBg === '#111111' ? '#0C0C0E' : storeSettings.themeCanvasBg || '#0C0C0E',
      }}
    >
      {/* Announcement Bar */}
      {storeSettings.announcementEnabled &&
        !announcementDismissed &&
        storeSettings.announcementText.trim() !== '' && (
          <div
            aria-hidden={drawerOpen}
            className={`bg-[#141417] border-b border-[#F4F3EE]/10 text-[#F4F3EE]/90 text-[11px] tracking-[0.06em] min-h-9 py-1.5 px-4 flex items-center justify-center relative transition-opacity ${
              drawerOpen ? 'pointer-events-none select-none' : ''
            }`}
          >
            <p className="text-center truncate pr-8">{storeSettings.announcementText}</p>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="absolute right-3 p-1 text-[#B3B4AE] hover:text-[#F4F3EE]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      {/* Header: Far-Left Menu Button + Official Logo · Right Language & Utilities */}
      <header
        aria-hidden={drawerOpen}
        className={`sticky top-0 z-40 bg-[#0B0B0D]/90 backdrop-blur-xl border-b border-[#F4F3EE]/10 transition-opacity ${
          drawerOpen ? 'pointer-events-none select-none' : ''
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="sc-left-navigation-drawer"
              className="w-10 h-10 flex items-center justify-center text-[#F4F3EE] border border-[#F4F3EE]/15 bg-[#141417] hover:border-[#C1155B] hover:text-[#F4F3EE] transition-colors shrink-0"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              aria-label={storeSettings.siteName}
              className="inline-flex items-center shrink-0"
            >
              <BrandLogo
                mode={storeSettings.logoMode}
                customLogoUrl={storeSettings.customLogoUrl}
                siteName={storeSettings.siteName}
                variant="header"
              />
            </a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
              aria-label="Switch language between Bangla and English"
              className="h-10 px-2.5 sm:px-3 border border-[#F4F3EE]/14 bg-[#141417] hover:border-[#6BB0A1] text-[11px] font-medium tracking-[0.04em] text-[#F4F3EE] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#6BB0A1]" />
              <span>{lang === 'bn' ? 'বাং | EN' : 'EN | বাং'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.actions.search}
              className="w-10 h-10 flex items-center justify-center text-[#F4F3EE]/90 hover:text-[#F4F3EE] hover:bg-[#141417] transition-colors"
            >
              <Search className="w-[17px] h-[17px]" />
            </button>

            <a
              href="/my-account"
              onClick={(e) => handleLinkClick(e, '/my-account')}
              aria-label={t.nav.myAccount}
              className={`w-10 h-10 flex items-center justify-center transition-colors ${
                route.view === 'account'
                  ? 'bg-[#C1155B] text-[#F4F3EE]'
                  : 'text-[#F4F3EE]/90 hover:text-[#F4F3EE] hover:bg-[#141417]'
              }`}
            >
              <User className="w-[17px] h-[17px]" />
            </a>

            <a
              href="/wishlist"
              onClick={(e) => handleLinkClick(e, '/wishlist')}
              aria-label={t.nav.wishlist}
              className={`relative w-10 h-10 flex items-center justify-center transition-colors ${
                route.view === 'wishlist'
                  ? 'bg-[#C1155B] text-[#F4F3EE]'
                  : 'text-[#F4F3EE]/90 hover:text-[#F4F3EE] hover:bg-[#141417]'
              }`}
            >
              <Heart className="w-[17px] h-[17px]" />
              {wishlistIds.length > 0 && (
                <span className="sr-only">({wishlistIds.length} saved)</span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Open cart drawer"
              className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] h-10 px-3.5 sm:px-4 text-[11px] font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{lang === 'bn' ? 'ব্যাগ' : 'Cart'}</span>
              <span className="border-l border-[#F4F3EE]/35 pl-2 tabular-nums">{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area — Renders Strictly Active Page Only; Locked While Menu is Open */}
      <main
        aria-hidden={drawerOpen}
        className={`flex-1 ${drawerOpen ? 'pointer-events-none select-none' : ''}`}
      >
        {showMaintenanceGate ? (
          <section className="max-w-xl mx-auto px-6 py-24 text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-[#18181B] border border-[#F4F3EE]/15 flex items-center justify-center">
              <ShieldAlert className="w-7 h-7 text-[#C1155B]" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
              {storeSettings.siteName}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
              {lang === 'bn' ? 'রক্ষণাবেক্ষণ মোড চালু রয়েছে' : 'Store Maintenance Mode Active'}
            </h1>
            <p className="text-sm text-[#B3B4AE] leading-relaxed">
              {storeSettings.maintenanceMessage}
            </p>
          </section>
        ) : (
          <>
            {route.view === 'home' && (
              <>
                {/* 1. Luxury Editorial Noir Hero */}
                <section className="relative sc-luxury-surface border-b border-[#F4F3EE]/10 overflow-hidden">
                  {storeSettings.themeBackgroundImageUrl && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
                      style={{ backgroundImage: `url(${storeSettings.themeBackgroundImageUrl})` }}
                    />
                  )}
                  <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-6 space-y-7">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-px bg-[#6BB0A1]" aria-hidden="true" />
                        <p className="text-[11px] font-medium tracking-[0.18em] text-[#6BB0A1]">
                          {storeSettings.heroKicker}
                        </p>
                      </div>
                      <h1 className="font-serif text-4xl sm:text-5xl lg:text-[60px] font-medium leading-[1.06] tracking-[-0.02em] text-[#F4F3EE]">
                        {storeSettings.heroHeadline}
                      </h1>
                      <p className="text-sm sm:text-base text-[#B3B4AE] max-w-lg leading-[1.75]">
                        {storeSettings.heroSubcopy}
                      </p>
                      <div className="flex flex-wrap items-center gap-3.5 pt-2">
                        <a
                          href="/collections/women"
                          onClick={(e) => handleLinkClick(e, '/collections/women')}
                          className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-8 py-3.5 text-xs font-semibold tracking-[0.08em] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                        >
                          {storeSettings.heroPrimaryCta}
                        </a>
                        <a
                          href="/collections/men"
                          onClick={(e) => handleLinkClick(e, '/collections/men')}
                          className="border border-[#F4F3EE]/25 hover:border-[#6BB0A1] text-[#F4F3EE] bg-[#141417]/70 backdrop-blur-sm px-8 py-3.5 text-xs font-semibold tracking-[0.08em] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                        >
                          {storeSettings.heroSecondaryCta}
                        </a>
                        <a
                          href="/contact"
                          onClick={(e) => handleLinkClick(e, '/contact')}
                          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-[#6BB0A1] hover:text-[#F4F3EE] px-2 py-3 border-b border-[#6BB0A1]/70 transition-colors whitespace-nowrap"
                        >
                          <span>{storeSettings.contactLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <div className="pt-6 border-t border-[#F4F3EE]/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#B3B4AE] tracking-[0.02em]">
                        <span>{displayOwnerLabel}: {displayOwnerName}</span>
                        <span aria-hidden="true" className="text-[#F4F3EE]/25">·</span>
                        <span>{displayLocation}</span>
                        <span aria-hidden="true" className="text-[#F4F3EE]/25">·</span>
                        <span>
                          {lang === 'bn' ? 'ক্যাশ অন ডেলিভারি সুবিধা' : 'Cash on Delivery Nationwide'}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <div className="relative p-2.5 sm:p-3 border border-[#F4F3EE]/12 bg-[#141417]/60">
                        <figure className="relative bg-[#141417] aspect-[3/4] max-h-[640px] w-full overflow-hidden">
                          <img
                            src={storeSettings.heroImageUrl || INITIAL_PRODUCTS[0].image}
                            alt={storeSettings.siteName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#0C0C0E]/85 via-transparent to-transparent pointer-events-none"
                          />
                          <figcaption className="absolute bottom-0 inset-x-0 px-5 py-4 text-[#F4F3EE] flex items-end justify-between gap-3">
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6BB0A1]">
                                {storeSettings.siteName}
                              </p>
                              <p className="text-xs text-[#F4F3EE]/85 mt-0.5">{displayLocation}</p>
                            </div>
                            <span className="text-xs font-medium text-[#F4F3EE] tabular-nums tracking-[0.04em]">
                              {currency}350 – {currency}950
                            </span>
                          </figcaption>
                        </figure>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Shop by Collection — Frameless Editorial Lookbook */}
                <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
                  <div className="flex items-end justify-between gap-4 pb-5 mb-10 border-b border-[#F4F3EE]/10">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.16em] text-[#6BB0A1] mb-2">
                        {t.sections.curatedDepartments}
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.1] text-[#F4F3EE]">
                        {t.sections.shopByCollection}
                      </h2>
                    </div>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="text-xs font-medium tracking-[0.06em] text-[#6BB0A1] hover:text-[#F4F3EE] border-b border-[#6BB0A1]/70 pb-1 whitespace-nowrap transition-colors"
                    >
                      {t.actions.viewAll}
                    </a>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
                    {[
                      {
                        title: t.nav.women,
                        sub:
                          lang === 'bn'
                            ? 'এমব্রয়ডারি কুর্তি ও সুতি থ্রি-পিস'
                            : 'Embroidered kurti & three-piece',
                        img:
                          storeSettings.collectionWomenImage ||
                          '/assets/products/floral-three-piece-pink.jpg',
                        path: '/collections/women',
                      },
                      {
                        title: t.nav.men,
                        sub:
                          lang === 'bn'
                            ? 'পিকে পোলো, মার্বেল ও অক্সফোর্ড শার্ট'
                            : 'Piqué polos, marble & Oxford shirts',
                        img:
                          storeSettings.collectionMenImage ||
                          '/assets/products/colorblock-pique-polo.jpg',
                        path: '/collections/men',
                      },
                      {
                        title: t.nav.newArrivals,
                        sub:
                          lang === 'bn'
                            ? 'র‍্যাগল্যান টি-শার্ট, হুডি ও নতুন শার্ট'
                            : 'Raglan tees, fleece hoodie & new drops',
                        img:
                          storeSettings.collectionNewArrivalsImage ||
                          '/assets/products/born-again-raglan-tee.jpg',
                        path: '/new-arrivals',
                      },
                      {
                        title: t.nav.specialOffers,
                        sub:
                          lang === 'bn'
                            ? 'অফার মূল্যে কটন পোলো ও বেস্ট সেলার'
                            : 'Special offer polos & seasonal value',
                        img:
                          storeSettings.collectionOffersImage ||
                          '/assets/products/striped-black-polo.jpg',
                        path: '/special-offers',
                      },
                    ].map((col) => (
                      <a
                        key={col.path}
                        href={col.path}
                        onClick={(e) => handleLinkClick(e, col.path)}
                        className="group relative block aspect-[3/4] bg-[#141417] overflow-hidden sc-card-lift"
                      >
                        <img
                          src={col.img}
                          alt={col.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0C0C0E]/90 via-[#0C0C0E]/20 to-transparent"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                          <h3 className="font-serif text-xl sm:text-2xl text-[#F4F3EE] group-hover:text-[#6BB0A1] transition-colors">
                            {col.title}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#F4F3EE]/75 mt-1 leading-snug">
                            {col.sub}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>

                {/* 3. Main Catalog Preview on Home (Gallery-Grade Frameless Cards) */}
                <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-20">
                  <div className="flex items-end justify-between gap-4 pb-5 mb-10 border-b border-[#F4F3EE]/10">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.16em] text-[#C1155B] mb-2">
                        {storeSettings.siteName} · {products.length}{' '}
                        {lang === 'bn' ? 'টি বাছাইকৃত কালেকশন' : 'Curated Pieces'}
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.1] text-[#F4F3EE]">
                        {lang === 'bn' ? 'আমাদের মূল কালেকশন' : 'Featured Collection'}
                      </h2>
                    </div>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="text-xs font-medium tracking-[0.06em] text-[#F4F3EE]/85 hover:text-[#6BB0A1] border-b border-[#F4F3EE]/40 pb-1 whitespace-nowrap transition-colors"
                    >
                      {t.actions.exploreShop}
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
                    {homeFeaturedProducts.map((item) => {
                      const inWishlist = wishlistIds.includes(item.id);
                      return (
                        <article
                          key={item.id}
                          className="group flex flex-col sc-card-lift"
                        >
                          <div className="relative aspect-[3/4] bg-[#141417] overflow-hidden mb-4">
                            <button
                              type="button"
                              onClick={() => openProduct(item)}
                              className="w-full h-full block text-left"
                            >
                              <img
                                src={item.image}
                                alt={item.imageAlt}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                              />
                            </button>
                            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                              <button
                                type="button"
                                onClick={() => handleQuickView(item)}
                                className="bg-[#0B0B0D]/85 backdrop-blur-md text-[#F4F3EE] px-3.5 py-2 text-[11px] font-medium tracking-[0.04em] inline-flex items-center gap-1.5 border border-[#F4F3EE]/15 hover:border-[#6BB0A1] transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>{t.actions.quickView}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWishlist(item.id)}
                                aria-label={inWishlist ? 'Remove from wishlist' : 'Save to wishlist'}
                                className="w-9 h-9 bg-[#0B0B0D]/85 backdrop-blur-md flex items-center justify-center border border-[#F4F3EE]/15 hover:border-[#C1155B] text-[#F4F3EE] transition-colors"
                              >
                                <Heart
                                  className={`w-4 h-4 ${inWishlist ? 'fill-[#C1155B] text-[#C1155B]' : ''}`}
                                />
                              </button>
                            </div>
                          </div>

                          <p className="text-[11px] tracking-[0.08em] text-[#6BB0A1] mb-1 truncate">
                            {item.categoryLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => openProduct(item)}
                            className="text-left font-serif text-xl text-[#F4F3EE] hover:text-[#6BB0A1] mb-3 line-clamp-2 transition-colors leading-snug"
                          >
                            {getDisplayProductName(item)}
                          </button>

                          <div className="mt-auto flex items-center justify-between pt-3 border-t border-[#F4F3EE]/10 group-hover:border-[#C1155B]/50 transition-colors">
                            <div className="text-[15px] font-medium tabular-nums text-[#F4F3EE]">
                              {item.salePrice ? (
                                <span className="flex items-center gap-2">
                                  <span className="text-[#C1155B]">
                                    {currency}
                                    {item.salePrice.toLocaleString()}
                                  </span>
                                  <span className="line-through text-xs text-[#B3B4AE]">
                                    {currency}
                                    {item.price.toLocaleString()}
                                  </span>
                                </span>
                              ) : (
                                <span>
                                  {currency}
                                  {item.price.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                addToBag(
                                  item,
                                  item.sizes[0] || 'Free Size',
                                  item.colors[0]?.name || 'Standard',
                                  1
                                )
                              }
                              className="text-[11px] font-semibold tracking-[0.06em] text-[#6BB0A1] hover:text-[#F4F3EE] border-b border-[#6BB0A1]/70 pb-0.5 whitespace-nowrap transition-colors"
                            >
                              {t.actions.addToCart}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>

                {/* Optional Style Profile Curation (shown only if customer opts in) */}
                {personalizedPicks.length > 0 && (
                  <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-16">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-8 border-b border-[#F4F3EE]/12">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1] mb-2">
                          {styleProfile.preferredDepartment} · {styleProfile.preferredSize}
                        </p>
                        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
                          {t.sections.selectedForYou}
                        </h2>
                      </div>
                      <a
                        href="/my-account"
                        onClick={(e) => handleLinkClick(e, '/my-account')}
                        className="text-xs font-semibold uppercase tracking-[0.06em] border-b border-[#F4F3EE] pb-0.5 whitespace-nowrap"
                      >
                        {t.nav.myAccount}
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                      {personalizedPicks.map((item) => (
                        <article
                          key={item.id}
                          className="group bg-[#18181B] border border-[#F4F3EE]/12 p-3 flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => openProduct(item)}
                            className="aspect-[3/4] bg-[#202024] overflow-hidden mb-3 block"
                          >
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                            />
                          </button>
                          <p className="text-[11px] uppercase tracking-[0.06em] text-[#6BB0A1] mb-1">
                            {item.categoryLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => openProduct(item)}
                            className="text-left font-serif text-xl text-[#F4F3EE] mb-2"
                          >
                            {getDisplayProductName(item)}
                          </button>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <span className="text-sm font-medium tabular-nums">
                              {currency}
                              {(item.salePrice ?? item.price).toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                addToBag(
                                  item,
                                  item.sizes[0] || styleProfile.preferredSize,
                                  item.colors[0]?.name || 'Standard',
                                  1
                                )
                              }
                              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6BB0A1] border-b border-[#6BB0A1] pb-0.5"
                            >
                              {t.actions.addToCart}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* 4. About / Story Section */}
                <section className="bg-[#111114] border-y border-[#F4F3EE]/10">
                  <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                    <div className="lg:col-span-6 p-2.5 sm:p-3 border border-[#F4F3EE]/10 bg-[#141417]/60">
                      <figure className="relative aspect-[4/3] bg-[#1C1C21] overflow-hidden">
                        <img
                          src={storeSettings.storyImageUrl || INITIAL_PRODUCTS[1].image}
                          alt={storeSettings.siteName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </figure>
                    </div>
                    <div className="lg:col-span-6 space-y-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                        {storeSettings.storyKicker}
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#F4F3EE]">
                        {storeSettings.storyHeadline}
                      </h2>
                      <p className="text-sm sm:text-base text-[#B3B4AE] leading-relaxed max-w-xl">
                        {storeSettings.storyBody}
                      </p>
                      <div className="flex flex-wrap items-center gap-5 pt-2">
                        <a
                          href="/about"
                          onClick={(e) => handleLinkClick(e, '/about')}
                          className="inline-flex items-center gap-2 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                        >
                          <span>{t.nav.about}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href="/special-offers"
                          onClick={(e) => handleLinkClick(e, '/special-offers')}
                          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6BB0A1] border-b border-[#6BB0A1] pb-0.5 whitespace-nowrap"
                        >
                          {t.nav.specialOffers}
                        </a>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 5. Newsletter Section */}
                <section className="bg-[#111111]">
                  <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-6 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                        {storeSettings.newsletterKicker}
                      </p>
                      <h2 className="font-serif text-3xl text-[#F4F3EE]">
                        {storeSettings.newsletterHeadline}
                      </h2>
                      <p className="text-sm text-[#B3B4AE]">{storeSettings.newsletterSubcopy}</p>
                    </div>
                    <form onSubmit={handleNewsletterSubmit} className="lg:col-span-6 space-y-2">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="email"
                          required
                          value={newsletterEmail}
                          onChange={(e) => setNewsletterEmail(e.target.value)}
                          placeholder={
                            lang === 'bn'
                              ? 'আপনার ইমেইল ঠিকানা লিখুন'
                              : 'Enter your email address'
                          }
                          className="flex-1 min-h-11 px-4 bg-[#18181B] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE] placeholder:text-[#B3B4AE]/60 focus:outline-none focus:border-[#C1155B]"
                        />
                        <button
                          type="submit"
                          className="min-h-11 px-7 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                        >
                          {t.actions.subscribe}
                        </button>
                      </div>
                      {newsletterNotice && (
                        <p className="text-xs text-[#6BB0A1]">{newsletterNotice}</p>
                      )}
                    </form>
                  </div>
                </section>

                {/* 6. Highlighted Official Social Media Channels */}
                {storeSettings.showSocialShowcase && (
                  <SocialShowcase
                    lang={lang}
                    siteName={storeSettings.siteName}
                    socialUrls={{
                      facebookUrl: storeSettings.facebookUrl,
                      instagramUrl: storeSettings.instagramUrl,
                      tiktokUrl: storeSettings.tiktokUrl,
                    }}
                  />
                )}
              </>
            )}

            {/* Dedicated Catalog Pages */}
            {isCatalogView && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-8">
                <div className="border-b border-[#F4F3EE]/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1] mb-2">
                      {catalogEyebrow}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl text-[#F4F3EE]">
                      {catalogHeading}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {route.view === 'shop' && (
                      <>
                        <div className="flex items-center border border-[#F4F3EE]/15 bg-[#18181B]">
                          {(['All', 'Women', 'Men'] as const).map((dept) => (
                            <button
                              key={dept}
                              type="button"
                              onClick={() => setShopDeptFilter(dept)}
                              className={`px-3.5 py-2 text-xs font-medium transition-colors ${
                                shopDeptFilter === dept
                                  ? 'bg-[#C1155B] text-[#F4F3EE]'
                                  : 'text-[#B3B4AE] hover:text-[#F4F3EE]'
                              }`}
                            >
                              {lang === 'bn'
                                ? dept === 'All'
                                  ? 'সব'
                                  : dept === 'Women'
                                    ? 'মেয়েদের'
                                    : 'ছেলেদের'
                                : dept}
                            </button>
                          ))}
                        </div>

                        <select
                          value={shopCollectionFilter}
                          onChange={(e) =>
                            setShopCollectionFilter(
                              e.target.value as typeof shopCollectionFilter
                            )
                          }
                          aria-label="Filter by collection"
                          className="px-3.5 py-2 text-xs bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                        >
                          <option value="All">
                            {lang === 'bn' ? 'সব কালেকশন' : 'All Edits'}
                          </option>
                          <option value="New Arrivals">{t.nav.newArrivals}</option>
                          <option value="Best Sellers">{t.nav.bestSellers}</option>
                          <option value="Signature">
                            {lang === 'bn' ? 'সিগনেচার কালেকশন' : 'Signature'}
                          </option>
                        </select>
                      </>
                    )}

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="Sort products"
                      className="px-3.5 py-2 text-xs bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    >
                      <option value="featured">
                        {lang === 'bn' ? 'সাজানো: ডিফল্ট' : 'Sort: Curated'}
                      </option>
                      <option value="price-asc">
                        {lang === 'bn' ? 'দাম: কম থেকে বেশি' : 'Price: Low to High'}
                      </option>
                      <option value="price-desc">
                        {lang === 'bn' ? 'দাম: বেশি থেকে কম' : 'Price: High to Low'}
                      </option>
                    </select>
                  </div>
                </div>

                {catalogForRoute.length === 0 ? (
                  <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-10 text-center space-y-4">
                    <p className="text-sm text-[#B3B4AE]">{t.sections.noProductsFound}</p>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="inline-block bg-[#C1155B] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                    >
                      {t.actions.exploreShop}
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                    {catalogForRoute.map((item) => (
                      <article
                        key={item.id}
                        className="group bg-[#18181B] border border-[#F4F3EE]/12 hover:border-[#C1155B] p-3.5 flex flex-col transition-colors"
                      >
                        <div className="relative aspect-[3/4] bg-[#202024] overflow-hidden mb-3.5">
                          <button
                            type="button"
                            onClick={() => openProduct(item)}
                            className="w-full h-full block"
                          >
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </button>
                          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => handleQuickView(item)}
                              className="bg-[#111111]/95 text-[#F4F3EE] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] border border-[#F4F3EE]/20"
                            >
                              {t.actions.quickView}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(item.id)}
                              aria-label="Toggle wishlist"
                              className="w-9 h-9 bg-[#111111]/95 flex items-center justify-center border border-[#F4F3EE]/20 text-[#F4F3EE]"
                            >
                              <Heart
                                className={`w-4 h-4 ${wishlistIds.includes(item.id) ? 'fill-[#C1155B] text-[#C1155B]' : ''}`}
                              />
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] uppercase tracking-[0.06em] text-[#6BB0A1] mb-1">
                          {item.categoryLabel} · {item.collection}
                        </p>
                        <button
                          type="button"
                          onClick={() => openProduct(item)}
                          className="text-left font-serif text-xl text-[#F4F3EE] hover:text-[#6BB0A1] mb-2"
                        >
                          {getDisplayProductName(item)}
                        </button>
                        <div className="mt-auto flex items-center justify-between pt-2 border-t border-[#F4F3EE]/10">
                          <div className="text-sm font-semibold tabular-nums">
                            {item.salePrice ? (
                              <span className="flex items-center gap-2">
                                <span className="text-[#C1155B]">
                                  {currency}
                                  {item.salePrice.toLocaleString()}
                                </span>
                                <span className="line-through text-xs text-[#B3B4AE]">
                                  {currency}
                                  {item.price.toLocaleString()}
                                </span>
                              </span>
                            ) : (
                              <span>
                                {currency}
                                {item.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openProduct(item)}
                            className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6BB0A1] border-b border-[#6BB0A1]"
                          >
                            {t.actions.selectOptions}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Dedicated About Page */}
            {route.view === 'about' && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
                <div className="border-b border-[#F4F3EE]/12 pb-6 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                    {t.sections.aboutHouse}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl text-[#F4F3EE]">
                    {storeSettings.siteName}
                  </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                  <div className="lg:col-span-6 space-y-5">
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
                      {storeSettings.aboutHeadline}
                    </h2>
                    <p className="text-sm sm:text-base text-[#B3B4AE] leading-relaxed">
                      {storeSettings.aboutBody1}
                    </p>
                    <p className="text-sm sm:text-base text-[#B3B4AE] leading-relaxed">
                      {storeSettings.aboutBody2}
                    </p>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#F4F3EE]/12 text-xs">
                      <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-4 flex items-center gap-3">
                        {storeSettings.ownerAvatarUrl && (
                          <img
                            src={storeSettings.ownerAvatarUrl}
                            alt={storeSettings.ownerName}
                            className="w-12 h-12 object-cover border border-[#F4F3EE]/20 shrink-0"
                          />
                        )}
                        <div className="space-y-1 min-w-0">
                          <dt className="uppercase tracking-[0.08em] text-[#6BB0A1]">
                            {t.sections.ownerLabel}
                          </dt>
                          <dd className="font-medium text-sm text-[#F4F3EE] truncate">
                            {storeSettings.ownerName}
                          </dd>
                        </div>
                      </div>
                      <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-4 space-y-1">
                        <dt className="uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {t.sections.locationLabel}
                        </dt>
                        <dd className="font-medium text-sm text-[#F4F3EE]">
                          {storeSettings.businessLocation}
                        </dd>
                      </div>
                      <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-4 space-y-1 sm:col-span-2">
                        <dt className="uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {t.sections.focusLabel}
                        </dt>
                        <dd className="font-medium text-sm text-[#F4F3EE]">
                          {t.sections.focusValue}
                        </dd>
                      </div>
                    </dl>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <a
                        href="/shop"
                        onClick={(e) => handleLinkClick(e, '/shop')}
                        className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                      >
                        {t.actions.exploreShop}
                      </a>
                      <a
                        href="/contact"
                        onClick={(e) => handleLinkClick(e, '/contact')}
                        className="border border-[#F4F3EE]/25 hover:border-[#6BB0A1] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                      >
                        {storeSettings.contactLabel}
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-6 aspect-[4/3] bg-[#18181B] border border-[#F4F3EE]/12 overflow-hidden">
                    <img
                      src={storeSettings.storyImageUrl || INITIAL_PRODUCTS[1].image}
                      alt={storeSettings.siteName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </section>
            )}

            {/* Dedicated Contact Page — Conditional Contact Fields Only */}
            {route.view === 'contact' && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10">
                <div className="border-b border-[#F4F3EE]/12 pb-6 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                    {storeSettings.siteName}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl text-[#F4F3EE]">
                    {storeSettings.contactLabel}
                  </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                  <div className="lg:col-span-5 bg-[#18181B] border border-[#F4F3EE]/12 p-6 sm:p-8 space-y-5">
                    <div className="flex items-center gap-4">
                      {storeSettings.ownerAvatarUrl && (
                        <img
                          src={storeSettings.ownerAvatarUrl}
                          alt={storeSettings.ownerName}
                          className="w-16 h-16 object-cover border border-[#F4F3EE]/20 shrink-0"
                        />
                      )}
                      <div>
                        <h2 className="font-serif text-2xl text-[#F4F3EE]">
                          {lang === 'bn' ? 'স্বত্বাধিকারী ও ব্যবসার তথ্য' : 'Owner & Business Details'}
                        </h2>
                        <p className="text-xs text-[#6BB0A1] mt-0.5">{storeSettings.ownerName}</p>
                      </div>
                    </div>
                    <dl className="space-y-4 text-sm border-t border-[#F4F3EE]/10 pt-4">
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {lang === 'bn' ? 'প্রতিষ্ঠানের নাম' : 'Brand Name'}
                        </dt>
                        <dd className="font-medium text-[#F4F3EE] mt-0.5">
                          {storeSettings.siteName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {t.sections.ownerLabel}
                        </dt>
                        <dd className="font-medium text-[#F4F3EE] mt-0.5">
                          {storeSettings.ownerName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {t.sections.locationLabel}
                        </dt>
                        <dd className="font-medium text-[#F4F3EE] mt-0.5 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#C1155B] shrink-0" />
                          <span>{storeSettings.businessLocation}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                          {t.sections.focusLabel}
                        </dt>
                        <dd className="text-[#B3B4AE] mt-0.5">{t.sections.focusValue}</dd>
                      </div>
                      {storeSettings.contactEmail.trim() !== '' && (
                        <div>
                          <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                            {lang === 'bn' ? 'সরাসরি ইমেইল' : 'Direct Email'}
                          </dt>
                          <dd className="font-medium text-[#F4F3EE] mt-0.5">
                            {storeSettings.contactEmail}
                          </dd>
                        </div>
                      )}
                      {storeSettings.contactPhone.trim() !== '' && (
                        <div>
                          <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                            {lang === 'bn' ? 'সরাসরি মোবাইল' : 'Direct Phone'}
                          </dt>
                          <dd className="font-medium text-[#F4F3EE] mt-0.5">
                            {storeSettings.contactPhone}
                          </dd>
                        </div>
                      )}
                      {storeSettings.supportHours.trim() !== '' && (
                        <div>
                          <dt className="text-[11px] uppercase tracking-[0.08em] text-[#6BB0A1]">
                            {lang === 'bn' ? 'যোগাযোগের সময়' : 'Availability'}
                          </dt>
                          <dd className="text-[#B3B4AE] mt-0.5">{storeSettings.supportHours}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="border-t border-[#F4F3EE]/10 pt-5 space-y-2.5">
                      <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6BB0A1]">
                        {lang === 'bn' ? 'অফিশিয়াল সোশ্যাল মিডিয়া' : 'Official Social Media'}
                      </p>
                      <SocialIconRow
                        lang={lang}
                        socialUrls={{
                          facebookUrl: storeSettings.facebookUrl,
                          instagramUrl: storeSettings.instagramUrl,
                          tiktokUrl: storeSettings.tiktokUrl,
                        }}
                      />
                    </div>
                  </div>

                  <form
                    onSubmit={handleContactFormSubmit}
                    className="lg:col-span-7 bg-[#18181B] border border-[#F4F3EE]/12 p-6 sm:p-8 space-y-4"
                  >
                    <h2 className="font-serif text-2xl text-[#F4F3EE]">
                      {lang === 'bn'
                        ? `${storeSettings.ownerName}-কে সরাসরি মেসেজ পাঠান`
                        : `Send a Message to ${storeSettings.ownerName}`}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="text-xs font-medium space-y-1">
                        <span className="text-[#B3B4AE]">
                          {lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
                        </span>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your name'}
                          className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                        />
                      </label>
                      <label className="text-xs font-medium space-y-1">
                        <span className="text-[#B3B4AE]">
                          {lang === 'bn' ? 'ইমেইল বা ফোন নম্বর' : 'Email or Phone'}
                        </span>
                        <input
                          type="text"
                          required
                          value={contactReplyEmail}
                          onChange={(e) => setContactReplyEmail(e.target.value)}
                          placeholder={lang === 'bn' ? 'মোবাইল বা ইমেইল' : 'you@domain.com'}
                          className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium space-y-1">
                      <span className="text-[#B3B4AE]">{lang === 'bn' ? 'বিষয়' : 'Subject'}</span>
                      <input
                        type="text"
                        required
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        placeholder={
                          lang === 'bn'
                            ? 'সাইজ, ডেলিভারি বা অর্ডার সংক্রান্ত প্রশ্ন'
                            : 'Sizing, delivery, or order inquiry'
                        }
                        className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                      />
                    </label>
                    <label className="block text-xs font-medium space-y-1">
                      <span className="text-[#B3B4AE]">{lang === 'bn' ? 'বিস্তারিত বার্তা' : 'Message'}</span>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={
                          lang === 'bn'
                            ? 'আপনার বার্তা লিখুন…'
                            : `Write your message for ${storeSettings.ownerName}…`
                        }
                        className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                      />
                    </label>
                    <button
                      type="submit"
                      className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
                    >
                      {lang === 'bn' ? 'মেসেজ পাঠান' : 'Send Message'}
                    </button>
                    {contactSubmittedNotice && (
                      <p className="text-xs text-[#6BB0A1] flex items-center gap-1.5 pt-1">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{contactSubmittedNotice}</span>
                      </p>
                    )}
                  </form>
                </div>
              </section>
            )}

            {/* Dedicated Wishlist Page */}
            {route.view === 'wishlist' && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-8">
                <div className="border-b border-[#F4F3EE]/12 pb-6 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1] mb-2">
                      {storeSettings.siteName}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl text-[#F4F3EE]">
                      {t.sections.wishlistTitle}
                    </h1>
                  </div>
                  <a
                    href="/shop"
                    onClick={(e) => handleLinkClick(e, '/shop')}
                    className="text-xs font-semibold uppercase tracking-[0.06em] border-b border-[#6BB0A1] text-[#6BB0A1] pb-0.5"
                  >
                    {t.actions.continueShopping}
                  </a>
                </div>

                {wishlistProducts.length === 0 ? (
                  <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-10 text-center space-y-4">
                    <p className="text-sm text-[#B3B4AE]">{t.sections.emptyWishlist}</p>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="inline-block bg-[#C1155B] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                    >
                      {t.actions.exploreShop}
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                    {wishlistProducts.map((item) => (
                      <article
                        key={item.id}
                        className="bg-[#18181B] border border-[#F4F3EE]/12 p-4 flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => openProduct(item)}
                          className="aspect-[3/4] bg-[#202024] overflow-hidden mb-3 block"
                        >
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <p className="text-[11px] uppercase tracking-[0.06em] text-[#6BB0A1]">
                          {item.categoryLabel}
                        </p>
                        <h2 className="font-serif text-xl text-[#F4F3EE] mt-1">
                          {getDisplayProductName(item)}
                        </h2>
                        <p className="text-sm font-medium tabular-nums mt-1 mb-4">
                          {currency}
                          {(item.salePrice ?? item.price).toLocaleString()}
                        </p>
                        <div className="mt-auto flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              addToBag(
                                item,
                                item.sizes[0] || 'Free Size',
                                item.colors[0]?.name || 'Standard',
                                1
                              )
                            }
                            className="flex-1 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-2.5 text-xs font-semibold uppercase tracking-[0.06em]"
                          >
                            {t.actions.addToCart}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(item.id)}
                            aria-label={`Remove ${item.name} from wishlist`}
                            className="px-3 py-2.5 border border-[#F4F3EE]/20 text-xs hover:bg-[#202024]"
                          >
                            {t.actions.remove}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Dedicated Full Cart Page */}
            {route.view === 'cart' && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-8">
                <div className="border-b border-[#F4F3EE]/12 pb-6 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1] mb-2">
                      {storeSettings.siteName}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl text-[#F4F3EE]">
                      {t.sections.cartTitle}
                    </h1>
                  </div>
                  <a
                    href="/shop"
                    onClick={(e) => handleLinkClick(e, '/shop')}
                    className="text-xs font-semibold uppercase tracking-[0.06em] border-b border-[#6BB0A1] text-[#6BB0A1] pb-0.5"
                  >
                    {t.actions.continueShopping}
                  </a>
                </div>

                {cart.length === 0 ? (
                  <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-10 text-center space-y-4">
                    <p className="text-sm text-[#B3B4AE]">{t.sections.emptyCart}</p>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="inline-block bg-[#C1155B] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                    >
                      {t.actions.exploreShop}
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-8 bg-[#18181B] border border-[#F4F3EE]/12 divide-y divide-[#F4F3EE]/10">
                      {cart.map((entry, idx) => {
                        const unit = entry.product.salePrice ?? entry.product.price;
                        return (
                          <div
                            key={`${entry.product.id}-${entry.size}-${entry.color}`}
                            className="p-5 flex gap-5 items-center"
                          >
                            <img
                              src={entry.product.image}
                              alt={entry.product.imageAlt}
                              referrerPolicy="no-referrer"
                              className="w-20 h-26 object-cover bg-[#202024] shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <h2 className="font-serif text-xl text-[#F4F3EE]">
                                {getDisplayProductName(entry.product)}
                              </h2>
                              <p className="text-xs text-[#B3B4AE]">
                                {entry.color} · {entry.size}
                              </p>
                              <div className="inline-flex items-center border border-[#F4F3EE]/15 mt-2 bg-[#111111]">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(idx, -1)}
                                  aria-label="Decrease quantity"
                                  className="w-8 h-8 flex items-center justify-center hover:bg-[#202024]"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-medium tabular-nums">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(idx, 1)}
                                  aria-label="Increase quantity"
                                  className="w-8 h-8 flex items-center justify-center hover:bg-[#202024]"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="text-right space-y-2">
                              <p className="text-sm font-medium tabular-nums">
                                {currency}
                                {(unit * entry.quantity).toLocaleString()}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeCartItem(idx)}
                                aria-label={`Remove ${entry.product.name}`}
                                className="text-xs text-[#B3B4AE] hover:text-[#C1155B] inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t.actions.remove}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <aside className="lg:col-span-4 bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-4">
                      <h2 className="font-serif text-2xl text-[#F4F3EE]">
                        {t.sections.orderSummary}
                      </h2>
                      <form onSubmit={handleApplyCartVoucher} className="flex gap-2">
                        <input
                          type="text"
                          value={cartVoucherInput}
                          onChange={(e) => setCartVoucherInput(e.target.value)}
                          placeholder={lang === 'bn' ? 'ভাউচার কোড' : 'Voucher code'}
                          className="flex-1 px-3 py-2 text-xs bg-[#111111] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] border border-[#F4F3EE]/25"
                        >
                          {t.actions.apply}
                        </button>
                      </form>
                      {cartVoucherError && (
                        <p className="text-xs text-[#C1155B]">{cartVoucherError}</p>
                      )}
                      <div className="space-y-2 text-sm pt-2 border-t border-[#F4F3EE]/10 tabular-nums">
                        <div className="flex justify-between text-[#B3B4AE]">
                          <span>{t.checkout.subtotal}</span>
                          <span>
                            {currency}
                            {cartSubtotal.toLocaleString()}
                          </span>
                        </div>
                        {appliedCoupon && (
                          <div className="flex justify-between text-[#6BB0A1]">
                            <span>{appliedCoupon.code}</span>
                            <span>
                              −{currency}
                              {cartDiscount.toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#B3B4AE]">
                          <span>{t.checkout.deliveryFee}</span>
                          <span>
                            {cartDeliveryFee === 0
                              ? t.checkout.free
                              : `${currency}${cartDeliveryFee.toLocaleString()}`}
                          </span>
                        </div>
                        <div className="flex justify-between font-medium text-base pt-2 border-t border-[#F4F3EE]/10">
                          <span>{t.checkout.total}</span>
                          <span>
                            {currency}
                            {cartNetTotal.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/checkout')}
                        className="w-full bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-3.5 text-xs font-semibold uppercase tracking-[0.08em]"
                      >
                        {t.actions.proceedCheckout}
                      </button>
                    </aside>
                  </div>
                )}
              </section>
            )}

            {/* Single Product Page */}
            {route.view === 'product' && activeProduct && (
              <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-16">
                <div className="text-xs text-[#B3B4AE] flex items-center gap-2 flex-wrap">
                  <a
                    href="/"
                    onClick={(e) => handleLinkClick(e, '/')}
                    className="hover:text-[#F4F3EE]"
                  >
                    {t.nav.home}
                  </a>
                  <span>/</span>
                  <a
                    href={
                      activeProduct.department === 'Women'
                        ? '/collections/women'
                        : '/collections/men'
                    }
                    onClick={(e) =>
                      handleLinkClick(
                        e,
                        activeProduct.department === 'Women'
                          ? '/collections/women'
                          : '/collections/men'
                      )
                    }
                    className="hover:text-[#F4F3EE]"
                  >
                    {activeProduct.department === 'Women' ? t.nav.women : t.nav.men}
                  </a>
                  <span>/</span>
                  <span className="text-[#F4F3EE]">{getDisplayProductName(activeProduct)}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                  <div className="lg:col-span-7 bg-[#18181B] border border-[#F4F3EE]/12 aspect-[3/4] overflow-hidden">
                    <img
                      src={activeProduct.image}
                      alt={activeProduct.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                    <div className="space-y-2 border-b border-[#F4F3EE]/12 pb-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                        {activeProduct.categoryLabel}
                      </p>
                      <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
                        {getDisplayProductName(activeProduct)}
                      </h1>
                      <div className="text-2xl font-semibold tabular-nums pt-1">
                        {activeProduct.salePrice ? (
                          <span className="flex items-center gap-3">
                            <span className="text-[#C1155B]">
                              {currency}
                              {activeProduct.salePrice.toLocaleString()}
                            </span>
                            <span className="line-through text-base text-[#B3B4AE]">
                              {currency}
                              {activeProduct.price.toLocaleString()}
                            </span>
                          </span>
                        ) : (
                          <span>
                            {currency}
                            {activeProduct.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6BB0A1] flex items-center gap-1.5 pt-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{activeProduct.stockStatus}</span>
                      </p>
                    </div>

                    <p className="text-sm text-[#B3B4AE] leading-relaxed">
                      {activeProduct.description}
                    </p>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#F4F3EE]">
                        {lang === 'bn' ? 'রং:' : 'Color:'} {selectedColor}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.colors.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setSelectedColor(c.name)}
                            className={`px-3.5 py-2 text-xs border inline-flex items-center gap-2 transition-colors ${
                              selectedColor === c.name
                                ? 'border-[#C1155B] bg-[#C1155B] text-[#F4F3EE]'
                                : 'border-[#F4F3EE]/20 bg-[#18181B] text-[#F4F3EE]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 border border-white/25"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span>{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#F4F3EE]">
                        {lang === 'bn' ? 'সাইজ:' : 'Size:'} {selectedSize}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-11 h-10 px-3 text-xs font-medium border transition-colors ${
                              selectedSize === size
                                ? 'border-[#C1155B] bg-[#C1155B] text-[#F4F3EE]'
                                : 'border-[#F4F3EE]/20 bg-[#18181B] text-[#F4F3EE]'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <div className="inline-flex items-center border border-[#F4F3EE]/20 bg-[#18181B]">
                        <button
                          type="button"
                          onClick={() => setPdpQuantity((q) => Math.max(1, q - 1))}
                          className="w-11 h-12 text-base hover:bg-[#202024]"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-sm font-medium tabular-nums">
                          {pdpQuantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPdpQuantity((q) => q + 1)}
                          className="w-11 h-12 text-base hover:bg-[#202024]"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToBag(activeProduct, selectedSize, selectedColor, pdpQuantity)
                        }
                        className="flex-1 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] h-12 text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
                      >
                        {t.actions.addToCart}
                      </button>
                    </div>

                    <div className="border-t border-[#F4F3EE]/12 pt-5 space-y-2 text-xs text-[#B3B4AE]">
                      <p>
                        <strong className="text-[#F4F3EE]">
                          {lang === 'bn' ? 'কাপড় / ফেব্রিক:' : 'Composition:'}
                        </strong>{' '}
                        {activeProduct.fabric}
                      </p>
                      <p>
                        {storeSettings.siteName} · {storeSettings.businessLocation}
                      </p>
                    </div>
                  </div>
                </div>

                {completeTheLookItems.length > 0 && (
                  <div className="border-t border-[#F4F3EE]/12 pt-12 space-y-6">
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
                      {lang === 'bn' ? 'একই বিভাগের আরও পোশাক' : 'Complete The Look'}
                    </h2>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                      {completeTheLookItems.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => openProduct(rel)}
                          className="text-left group bg-[#18181B] border border-[#F4F3EE]/12 p-3"
                        >
                          <div className="aspect-[3/4] bg-[#202024] overflow-hidden mb-2.5">
                            <img
                              src={rel.image}
                              alt={rel.imageAlt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                            />
                          </div>
                          <p className="font-serif text-lg text-[#F4F3EE]">
                            {getDisplayProductName(rel)}
                          </p>
                          <p className="text-xs tabular-nums text-[#6BB0A1]">
                            {currency}
                            {(rel.salePrice ?? rel.price).toLocaleString()}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {recentlyViewedIds.filter((id) => id !== activeProduct.id).length > 0 && (
                  <div className="border-t border-[#F4F3EE]/12 pt-12 space-y-6">
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
                      {lang === 'bn' ? 'সম্প্রতি দেখা পোশাক' : 'Recently Viewed'}
                    </h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                      {recentlyViewedIds
                        .map((id) => products.find((p) => p.id === id))
                        .filter((p): p is CatalogItem => p !== undefined && p.id !== activeProduct.id)
                        .map((rel) => (
                          <button
                            key={rel.id}
                            type="button"
                            onClick={() => openProduct(rel)}
                            className="text-left group bg-[#18181B] border border-[#F4F3EE]/12 p-3"
                          >
                            <div className="aspect-[3/4] bg-[#202024] overflow-hidden mb-2.5">
                              <img
                                src={rel.image}
                                alt={rel.imageAlt}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                              />
                            </div>
                            <p className="font-serif text-lg text-[#F4F3EE]">
                              {getDisplayProductName(rel)}
                            </p>
                            <p className="text-xs tabular-nums text-[#6BB0A1]">
                              {currency}
                              {(rel.salePrice ?? rel.price).toLocaleString()}
                            </p>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Checkout Page — Sends Order Directly to Admin Panel */}
            {route.view === 'checkout' && (
              <section className="max-w-[1160px] mx-auto px-4 sm:px-8 py-12">
                {lastOrder ? (
                  <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-8 sm:p-12 max-w-2xl mx-auto space-y-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
                      {storeSettings.siteName}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
                      {t.checkout.confirmedTitle} · {lastOrder.orderNumber}
                    </h1>
                    <p className="text-sm text-[#B3B4AE] leading-relaxed">
                      {lastOrder.customerName} ({lastOrder.customerPhone}) — {t.checkout.confirmedNote}
                    </p>
                    <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4 text-xs space-y-1.5 text-[#B3B4AE]">
                      <p>
                        <strong className="text-[#F4F3EE]">{t.checkout.paymentMethod}:</strong>{' '}
                        {lastOrder.paymentMethod}
                      </p>
                      <p>
                        <strong className="text-[#F4F3EE]">{t.checkout.address}:</strong>{' '}
                        {lastOrder.deliveryAddress}, {lastOrder.city}
                      </p>
                      <p className="tabular-nums">
                        <strong className="text-[#F4F3EE]">{t.checkout.total}:</strong> {currency}
                        {lastOrder.total.toLocaleString()}
                      </p>
                    </div>
                    {lastOrder.isGift && (
                      <div className="p-4 bg-[#111111] border border-[#F4F3EE]/10 text-xs space-y-1">
                        {lastOrder.giftRecipient && (
                          <p>
                            <strong>Gift Recipient:</strong> {lastOrder.giftRecipient}
                          </p>
                        )}
                        <p>
                          <strong>Signature Wrapping:</strong>{' '}
                          {lastOrder.giftWrap ? 'Included' : 'Standard'}
                        </p>
                        {lastOrder.giftMessage && (
                          <p>
                            <strong>Card Message:</strong> “{lastOrder.giftMessage}”
                          </p>
                        )}
                      </div>
                    )}
                    <div className="pt-4 border-t border-[#F4F3EE]/12 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => navigate('/my-account')}
                        className="bg-[#C1155B] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                      >
                        {t.nav.myAccount}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="border border-[#F4F3EE]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                      >
                        {t.nav.home}
                      </button>
                    </div>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-10 text-center space-y-4">
                    <h1 className="font-serif text-3xl text-[#F4F3EE]">
                      {t.sections.checkoutTitle}
                    </h1>
                    <p className="text-sm text-[#B3B4AE]">{t.sections.emptyCart}</p>
                    <a
                      href="/shop"
                      onClick={(e) => handleLinkClick(e, '/shop')}
                      className="inline-block bg-[#C1155B] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                    >
                      {t.actions.exploreShop}
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
                      <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
                        {t.sections.checkoutTitle}
                      </h1>
                      <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-4">
                        <h2 className="font-serif text-2xl text-[#F4F3EE]">
                          {t.checkout.customerDetails}
                        </h2>
                        <div className="space-y-3">
                          <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                            {t.checkout.fullName}
                            <input
                              type="text"
                              required
                              value={checkoutName}
                              onChange={(e) => setCheckoutName(e.target.value)}
                              placeholder={
                                lang === 'bn' ? 'ক্রেতার পূর্ণ নাম' : 'Enter recipient full name'
                              }
                              className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                            {t.checkout.phoneNumber}
                            <input
                              type="tel"
                              required
                              value={checkoutPhone}
                              onChange={(e) => setCheckoutPhone(e.target.value)}
                              placeholder="01XXXXXXXXX"
                              className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                            {t.checkout.address}
                            <input
                              type="text"
                              required
                              value={checkoutAddress}
                              onChange={(e) => setCheckoutAddress(e.target.value)}
                              placeholder={
                                lang === 'bn'
                                  ? 'বাসা, রোড, গ্রাম বা এলাকার নাম'
                                  : 'House, road, or area address'
                              }
                              className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                            />
                          </label>
                          <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                            {t.checkout.city}
                            <input
                              type="text"
                              required
                              value={checkoutCity}
                              onChange={(e) => setCheckoutCity(e.target.value)}
                              placeholder={
                                lang === 'bn'
                                  ? 'যেমন: রাজনগর, মৌলভীবাজার'
                                  : 'District & city'
                              }
                              className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                            />
                          </label>
                          <div className="pt-1">
                            <span className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE] mb-2">
                              {t.checkout.paymentMethod}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {(['Cash on Delivery', 'bKash', 'Nagad'] as const).map((pm) => (
                                <button
                                  key={pm}
                                  type="button"
                                  onClick={() => setCheckoutPayment(pm)}
                                  className={`px-3 py-2.5 text-xs font-medium border transition-colors ${
                                    checkoutPayment === pm
                                      ? 'bg-[#C1155B] border-[#C1155B] text-[#F4F3EE]'
                                      : 'bg-[#111111] border-[#F4F3EE]/15 text-[#B3B4AE]'
                                  }`}
                                >
                                  {pm}
                                </button>
                              ))}
                            </div>
                          </div>
                          <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                            {t.checkout.orderNote}
                            <input
                              type="text"
                              value={checkoutNote}
                              onChange={(e) => setCheckoutNote(e.target.value)}
                              placeholder={
                                lang === 'bn'
                                  ? 'সাইজ বা ডেলিভারি সংক্রান্ত কোনো নির্দেশনা থাকলে লিখুন'
                                  : 'Optional delivery or sizing note'
                              }
                              className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-4">
                        <h2 className="font-serif text-2xl text-[#F4F3EE]">
                          {lang === 'bn' ? 'গিফট র‍্যাপিং (ঐচ্ছিক)' : 'Gift Presentation (Optional)'}
                        </h2>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={isGift}
                            onChange={(e) => setIsGift(e.target.checked)}
                          />
                          <span>{lang === 'bn' ? 'এটি একটি গিফট অর্ডার' : 'This order is a gift'}</span>
                        </label>
                        {isGift && (
                          <div className="space-y-3 pt-1">
                            <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                              {lang === 'bn' ? 'প্রাপকের নাম' : 'Recipient Name'}
                              <input
                                type="text"
                                value={giftRecipient}
                                onChange={(e) => setGiftRecipient(e.target.value)}
                                className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                              />
                            </label>
                            <label className="flex items-center gap-2 text-xs text-[#B3B4AE]">
                              <input
                                type="checkbox"
                                checked={giftWrap}
                                onChange={(e) => setGiftWrap(e.target.checked)}
                              />
                              <span>
                                {lang === 'bn'
                                  ? 'গিফট র‍্যাপিং ও গার্মেন্ট ব্যাগ যুক্ত করুন'
                                  : 'Include signature wrapping & garment bag'}
                              </span>
                            </label>
                            <label className="block text-xs uppercase tracking-[0.06em] text-[#B3B4AE]">
                              {lang === 'bn' ? 'কার্ডের বার্তা' : 'Card Message'}
                              <textarea
                                rows={2}
                                value={giftMessage}
                                onChange={(e) => setGiftMessage(e.target.value)}
                                className="mt-1 w-full px-3.5 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                              />
                            </label>
                          </div>
                        )}
                        <button
                          type="submit"
                          className="w-full bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-3.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
                        >
                          {t.actions.placeOrder}
                        </button>
                      </div>
                    </form>

                    <aside className="lg:col-span-5 bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-4 self-start">
                      <h2 className="font-serif text-2xl text-[#F4F3EE]">
                        {t.sections.orderSummary}
                      </h2>
                      <div className="divide-y divide-[#F4F3EE]/10">
                        {cart.map((entry) => (
                          <div
                            key={`${entry.product.id}-${entry.size}-${entry.color}`}
                            className="py-3 flex justify-between text-sm gap-4"
                          >
                            <div>
                              <p className="font-medium">{getDisplayProductName(entry.product)}</p>
                              <p className="text-xs text-[#B3B4AE]">
                                {entry.color} · {entry.size} × {entry.quantity}
                              </p>
                            </div>
                            <span className="tabular-nums font-medium">
                              {currency}
                              {(
                                (entry.product.salePrice ?? entry.product.price) * entry.quantity
                              ).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2 border-t border-[#F4F3EE]/12 pt-3 text-xs tabular-nums">
                        <div className="flex justify-between text-[#B3B4AE]">
                          <span>{t.checkout.subtotal}</span>
                          <span>
                            {currency}
                            {cartSubtotal.toLocaleString()}
                          </span>
                        </div>
                        {appliedCoupon && (
                          <div className="flex justify-between text-[#6BB0A1]">
                            <span>{appliedCoupon.code}</span>
                            <span>
                              −{currency}
                              {cartDiscount.toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#B3B4AE]">
                          <span>{t.checkout.deliveryFee}</span>
                          <span>
                            {cartDeliveryFee === 0
                              ? t.checkout.free
                              : `${currency}${cartDeliveryFee.toLocaleString()}`}
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-[#F4F3EE]/12 pt-4 flex justify-between font-semibold text-base tabular-nums">
                        <span>{t.checkout.total}</span>
                        <span className="text-[#C1155B]">
                          {currency}
                          {cartNetTotal.toLocaleString()}
                        </span>
                      </div>
                    </aside>
                  </div>
                )}
              </section>
            )}

            {(route.view === 'account' || route.view === 'owner' || route.view === 'deliverables') && (
              <Suspense
                fallback={
                  <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20 text-center text-xs uppercase tracking-[0.14em] text-[#6BB0A1]">
                    {lang === 'bn' ? 'লোড হচ্ছে…' : 'Loading workspace…'}
                  </section>
                }
              >
                {route.view === 'account' && (
                  <CustomerAccountPortal
                    products={products}
                    currencySymbol={currency}
                    siteName={storeSettings.siteName}
                    ownerName={storeSettings.ownerName}
                    businessLocation={storeSettings.businessLocation}
                    contactLabel={storeSettings.contactLabel}
                    lang={lang}
                    wishlistIds={wishlistIds}
                    onToggleWishlist={toggleWishlist}
                    onOpenProduct={openProduct}
                    styleProfile={styleProfile}
                    onUpdateStyleProfile={setStyleProfile}
                    orders={sessionOrders}
                    supportMessages={supportMessages}
                    onCreateSupportMessage={handleCreateSupportMessage}
                    coupons={coupons}
                    birthdayProfile={birthdayProfile}
                    onSaveBirthdayProfile={setBirthdayProfile}
                    onNavigate={navigate}
                  />
                )}

                {route.view === 'owner' && (
                  <AdminAuthGate
                    lang={lang}
                    siteName={storeSettings.siteName}
                    ownerName={storeSettings.ownerName}
                    logoMode={storeSettings.logoMode}
                    customLogoUrl={storeSettings.customLogoUrl}
                    onNavigate={navigate}
                  >
                    {({ adminEmail, onSignOut }) => (
                      <OwnerControlCenter
                        lang={lang}
                        adminEmail={adminEmail}
                        onSignOut={onSignOut}
                        products={products}
                        onAddProduct={handleAddProduct}
                        onUpdateProduct={handleUpdateProduct}
                        onDeleteProduct={handleDeleteProduct}
                        clickStats={clickStats}
                        clickEvents={clickEvents}
                        onResetClickStats={() => {
                          setClickStats([]);
                          setClickEvents([]);
                        }}
                        orders={sessionOrders}
                        onUpdateOrderStatus={handleUpdateOrderStatus}
                        supportMessages={supportMessages}
                        onUpdateSupportStatus={(id, nextStatus) =>
                          setSupportMessages((prev) =>
                            prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m))
                          )
                        }
                        storeSettings={storeSettings}
                        onUpdateStoreSettings={(next) => {
                          setStoreSettings(next);
                          setLang(next.defaultLanguage);
                        }}
                        onResetStoreSettings={() => {
                          setStoreSettings(DEFAULT_STORE_SETTINGS);
                          setLang(DEFAULT_STORE_SETTINGS.defaultLanguage);
                        }}
                        coupons={coupons}
                        onAddCoupon={(c) =>
                          setCoupons((prev) => [
                            c,
                            ...prev.filter((existing) => existing.code !== c.code),
                          ])
                        }
                        birthdayProfile={birthdayProfile}
                      />
                    )}
                  </AdminAuthGate>
                )}

                {route.view === 'deliverables' && (
                  <AdminAuthGate
                    lang={lang}
                    siteName={storeSettings.siteName}
                    ownerName={storeSettings.ownerName}
                    logoMode={storeSettings.logoMode}
                    customLogoUrl={storeSettings.customLogoUrl}
                    onNavigate={navigate}
                  >
                    {() => <ThemePackageStudio />}
                  </AdminAuthGate>
                )}
              </Suspense>
            )}
          </>
        )}
      </main>

      {/* Footer — Luxury Obsidian Identity (No Public ZIP / Theme Downloads) */}
      <footer
        aria-hidden={drawerOpen}
        className={`bg-[#08080A] border-t border-[#F4F3EE]/10 text-[#F4F3EE] pt-16 pb-10 ${
          drawerOpen ? 'pointer-events-none select-none' : ''
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#F4F3EE]/10">
            <div className="space-y-3.5">
              <BrandLogo
                mode={storeSettings.logoMode}
                customLogoUrl={storeSettings.customLogoUrl}
                siteName={storeSettings.siteName}
                variant="footer"
              />
              <p className="text-xs text-[#B3B4AE] leading-relaxed max-w-xs">
                {storeSettings.footerBio}
              </p>
              <p className="text-[11px] text-[#B3B4AE]/90">{storeSettings.footerDeliveryNote}</p>
              {storeSettings.contactEmail.trim() !== '' && (
                <p className="text-xs text-[#F4F3EE]/80">{storeSettings.contactEmail}</p>
              )}
              {storeSettings.contactPhone.trim() !== '' && (
                <p className="text-xs text-[#F4F3EE]/80">{storeSettings.contactPhone}</p>
              )}
              {storeSettings.supportHours.trim() !== '' && (
                <p className="text-xs text-[#B3B4AE]">{storeSettings.supportHours}</p>
              )}
              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6BB0A1]">
                  {lang === 'bn' ? 'আমাদের ফলো করুন' : 'Follow Us'}
                </p>
                <SocialIconRow
                  lang={lang}
                  compact
                  socialUrls={{
                    facebookUrl: storeSettings.facebookUrl,
                    instagramUrl: storeSettings.instagramUrl,
                    tiktokUrl: storeSettings.tiktokUrl,
                  }}
                />
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#6BB0A1] mb-4">
                {lang === 'bn' ? 'কালেকশনসমূহ' : 'Collections'}
              </h3>
              <ul className="space-y-2.5 text-xs text-[#B3B4AE]">
                <li>
                  <a
                    href="/shop"
                    onClick={(e) => handleLinkClick(e, '/shop')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.shop}
                  </a>
                </li>
                <li>
                  <a
                    href="/collections/women"
                    onClick={(e) => handleLinkClick(e, '/collections/women')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.women}
                  </a>
                </li>
                <li>
                  <a
                    href="/collections/men"
                    onClick={(e) => handleLinkClick(e, '/collections/men')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.men}
                  </a>
                </li>
                <li>
                  <a
                    href="/new-arrivals"
                    onClick={(e) => handleLinkClick(e, '/new-arrivals')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.newArrivals}
                  </a>
                </li>
                <li>
                  <a
                    href="/special-offers"
                    onClick={(e) => handleLinkClick(e, '/special-offers')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.specialOffers}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#6BB0A1] mb-4">
                {lang === 'bn' ? 'কাস্টমার সেবা' : 'Client Care'}
              </h3>
              <ul className="space-y-2.5 text-xs text-[#B3B4AE]">
                <li>
                  <a
                    href="/about"
                    onClick={(e) => handleLinkClick(e, '/about')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.about}
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => handleLinkClick(e, '/contact')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {storeSettings.contactLabel}
                  </a>
                </li>
                <li>
                  <a
                    href="/my-account"
                    onClick={(e) => handleLinkClick(e, '/my-account')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.myAccount}
                  </a>
                </li>
                <li>
                  <a
                    href="/wishlist"
                    onClick={(e) => handleLinkClick(e, '/wishlist')}
                    className="hover:text-[#F4F3EE] transition-colors"
                  >
                    {t.nav.wishlist}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#6BB0A1]">
                {lang === 'bn' ? 'ওনার ও ঠিকানা' : 'Owner & Location'}
              </h3>
              <div className="space-y-1.5 text-xs text-[#B3B4AE]">
                <p className="text-[#F4F3EE] font-medium">
                  {displayOwnerLabel}: {displayOwnerName}
                </p>
                <p className="flex items-start gap-1.5 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-[#6BB0A1] shrink-0 mt-0.5" />
                  <span>{displayLocation}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-[#B3B4AE]">
            <p>
              {displayOwnerLabel}: <span className="text-[#F4F3EE]">{displayOwnerName}</span> ·{' '}
              {displayLocation}
            </p>
            <p>{storeSettings.copyrightText}</p>
          </div>
        </div>
      </footer>

      {/* Left-Side Slide-In Vertical Navigation Drawer — Locks Home Screen Until Closed */}
      <div
        id="sc-left-navigation-drawer"
        className={`fixed inset-0 z-50 flex justify-start transition-opacity duration-200 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!drawerOpen}
        aria-label="Site Navigation"
      >
        {/* Solid-blocking backdrop: clicking/swiping does NOT interact with home screen or auto-close menu */}
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md touch-none select-none"
          aria-hidden="true"
        />
        <aside
          className={`relative z-10 w-80 sm:w-96 max-w-[88vw] bg-[#0C0C0E]/98 backdrop-blur-2xl text-[#F4F3EE] border-r border-[#F4F3EE]/12 h-full flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-2xl ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="px-6 py-5 bg-[#121216] border-b border-[#F4F3EE]/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <BrandLogo
                mode={storeSettings.logoMode}
                customLogoUrl={storeSettings.customLogoUrl}
                siteName={storeSettings.siteName}
                variant="drawer"
              />
              <span className="text-[11px] text-[#B3B4AE] block mt-1.5 truncate">
                {storeSettings.siteTagline}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 flex items-center justify-center bg-[#1C1C21] border border-[#F4F3EE]/20 hover:border-[#C1155B] hover:bg-[#C1155B] text-[#F4F3EE] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav
            className="flex-1 overflow-y-auto px-4 py-5 space-y-1"
            aria-label="Primary Drawer Navigation"
          >
            {primaryDrawerLinks.map((item, idx) => {
              const isActive = normalizePath(item.path) === currentPath;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`group flex items-center justify-between px-4 py-3 font-serif text-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-[#C1155B] text-[#F4F3EE]'
                      : 'text-[#F4F3EE]/90 hover:bg-[#18181D] hover:text-[#6BB0A1] hover:translate-x-1'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-sans text-[10px] tabular-nums ${
                        isActive ? 'text-[#F4F3EE]/80' : 'text-[#B3B4AE]/60 group-hover:text-[#6BB0A1]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.path === '/cart' && bagCount > 0 && (
                    <span className="text-xs font-sans tabular-nums text-[#F4F3EE]">
                      {bagCount}
                    </span>
                  )}
                  {item.path === '/wishlist' && wishlistIds.length > 0 && (
                    <span className="text-xs font-sans tabular-nums text-[#F4F3EE]">
                      {wishlistIds.length}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>

          <div className="px-6 py-5 bg-[#121216] border-t border-[#F4F3EE]/10 space-y-3">
            <div className="space-y-2">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6BB0A1]">
                {lang === 'bn' ? 'সোশ্যাল মিডিয়া' : 'Social Media'}
              </p>
              <SocialIconRow
                lang={lang}
                compact
                socialUrls={{
                  facebookUrl: storeSettings.facebookUrl,
                  instagramUrl: storeSettings.instagramUrl,
                  tiktokUrl: storeSettings.tiktokUrl,
                }}
              />
            </div>
            <div className="space-y-1 text-xs pt-2 border-t border-[#F4F3EE]/10">
              <p className="text-[#F4F3EE] font-medium">
                {displayOwnerLabel}: {displayOwnerName}
              </p>
              <p className="text-[11px] text-[#B3B4AE] leading-snug">{displayLocation}</p>
            </div>
            <div className="pt-2 border-t border-[#F4F3EE]/10 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-[11px] text-[#B3B4AE] hover:text-[#F4F3EE] border-b border-[#F4F3EE]/25 pb-0.5 transition-colors"
              >
                {lang === 'bn' ? 'মেনু বন্ধ করুন' : 'Close Menu'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Garment Quick View"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setQuickViewProduct(null)}
          />
          <div className="relative z-10 bg-[#18181B] text-[#F4F3EE] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 border border-[#F4F3EE]/15 overflow-hidden">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 w-9 h-9 bg-[#111111] flex items-center justify-center border border-[#F4F3EE]/20"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-[3/4] bg-[#202024]">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#6BB0A1]">
                {quickViewProduct.categoryLabel}
              </p>
              <h2 className="font-serif text-3xl text-[#F4F3EE]">
                {getDisplayProductName(quickViewProduct)}
              </h2>
              <p className="text-lg font-semibold tabular-nums text-[#C1155B]">
                {currency}
                {(quickViewProduct.salePrice ?? quickViewProduct.price).toLocaleString()}
              </p>
              <p className="text-xs text-[#B3B4AE] leading-relaxed">
                {quickViewProduct.description}
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    addToBag(
                      quickViewProduct,
                      quickViewProduct.sizes[0] || 'Free Size',
                      quickViewProduct.colors[0]?.name || 'Standard',
                      1
                    );
                    setQuickViewProduct(null);
                  }}
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                >
                  {t.actions.addToCart}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = quickViewProduct;
                    setQuickViewProduct(null);
                    openProduct(target);
                  }}
                  className="border border-[#F4F3EE]/25 py-3 text-xs font-semibold uppercase tracking-[0.08em]"
                >
                  {t.actions.selectOptions}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay & Shopping Cart Slide-Over */}
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        currencySymbol={currency}
        siteName={storeSettings.siteName}
        lang={lang}
        onSelectProduct={openProduct}
      />
      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cart}
        currencySymbol={currency}
        deliveryCharge={storeSettings.deliveryCharge}
        freeShippingThreshold={storeSettings.freeShippingThreshold}
        lang={lang}
        onUpdateQty={updateCartQuantity}
        onRemove={removeCartItem}
        coupons={coupons}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onViewFullCart={() => navigate('/cart')}
        onProceedCheckout={() => navigate('/checkout')}
        onExploreShop={() => navigate('/shop')}
      />
    </div>
  );
}
