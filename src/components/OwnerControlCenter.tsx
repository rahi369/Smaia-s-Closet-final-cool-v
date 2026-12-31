import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Calendar,
  Camera,
  Check,
  Code2,
  Edit3,
  ExternalLink,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  MousePointerClick,
  Package,
  PackagePlus,
  Palette,
  RotateCcw,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  User as UserIcon,
  Users,
} from 'lucide-react';
import themeManifest from '../data/themeManifest.json';
import { CatalogItem } from '../data/storeCatalog';
import {
  BirthdayProfile,
  ClickEventLog,
  LanguageCode,
  LogoMode,
  MediaGalleryItem,
  OrderStatus,
  ProductClickRecord,
  SessionOrder,
  StoreCoupon,
  StoreSettings,
  SupportMessage,
} from '../types/storeTypes';
import { BrandLogo, OFFICIAL_LOGO_SRC } from './BrandLogo';
import { compressGalleryImage } from '../utils/imageUpload';

type AdminSection =
  | 'overview'
  | 'click-analytics'
  | 'orders'
  | 'products'
  | 'media-gallery'
  | 'customers'
  | 'inventory'
  | 'settings'
  | 'coupons'
  | 'customer-care'
  | 'birthday-club'
  | 'loyalty'
  | 'notifications'
  | 'campaigns'
  | 'developer-center';

const ADMIN_NAV: { id: AdminSection; labelBn: string; labelEn: string }[] = [
  { id: 'overview', labelBn: 'ওভারভিউ ও লাভ-ক্ষতি', labelEn: 'Overview & Profit' },
  { id: 'click-analytics', labelBn: 'কাস্টমার ক্লিক এনালাইটিক্স', labelEn: 'Customer Clicks' },
  { id: 'orders', labelBn: 'অর্ডার ম্যানেজমেন্ট', labelEn: 'Orders (Admin)' },
  { id: 'products', labelBn: 'প্রোডাক্ট ও ফটো আপলোড', labelEn: 'Products & Photos' },
  { id: 'media-gallery', labelBn: 'গ্যালারি, প্রোফাইল ও থিম', labelEn: 'Gallery, Profile & Theme' },
  { id: 'settings', labelBn: 'ওয়েবসাইটের সব কিছু এডিট', labelEn: 'Edit Everything & SEO' },
  { id: 'customers', labelBn: 'কাস্টমার তালিকা', labelEn: 'Customers' },
  { id: 'coupons', labelBn: 'ভাউচার ও কুপন', labelEn: 'Coupons (WC)' },
  { id: 'customer-care', labelBn: 'কাস্টমার মেসেজ', labelEn: 'Customer Care' },
  { id: 'birthday-club', labelBn: 'বার্থডে ক্লাব', labelEn: 'Birthday Club' },
  { id: 'loyalty', labelBn: 'লয়্যালটি ও রিওয়ার্ড', labelEn: 'Loyalty & Rewards' },
  { id: 'notifications', labelBn: 'নোটিফিকেশন ও ক্যাম্পেইন', labelEn: 'Campaign Studio' },
  { id: 'developer-center', labelBn: 'ডেভেলপার ও জিপ স্ট্যাটাস', labelEn: 'Developer Center' },
];

function renderNavIcon(id: AdminSection) {
  const cls = 'w-4 h-4 shrink-0 opacity-80';
  switch (id) {
    case 'overview':
      return <LayoutDashboard className={cls} />;
    case 'click-analytics':
      return <MousePointerClick className={cls} />;
    case 'orders':
      return <ShoppingBag className={cls} />;
    case 'products':
    case 'inventory':
      return <Package className={cls} />;
    case 'media-gallery':
      return <ImageIcon className={cls} />;
    case 'settings':
      return <Settings className={cls} />;
    case 'customers':
      return <Users className={cls} />;
    case 'coupons':
      return <Tag className={cls} />;
    case 'customer-care':
      return <MessageSquare className={cls} />;
    case 'birthday-club':
      return <Gift className={cls} />;
    case 'loyalty':
      return <Award className={cls} />;
    case 'notifications':
    case 'campaigns':
      return <Bell className={cls} />;
    case 'developer-center':
      return <Code2 className={cls} />;
  }
}

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending Review',
  'Confirmed',
  'Packed & Ready',
  'Dispatched to Courier',
  'Delivered',
  'Cancelled',
];

interface OwnerControlCenterProps {
  lang: LanguageCode;
  products: CatalogItem[];
  onAddProduct: (item: CatalogItem) => void;
  onUpdateProduct: (item: CatalogItem) => void;
  onDeleteProduct: (id: number) => void;
  clickStats: ProductClickRecord[];
  clickEvents: ClickEventLog[];
  onResetClickStats: () => void;
  orders: SessionOrder[];
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  supportMessages: SupportMessage[];
  onUpdateSupportStatus: (id: number, status: string) => void;
  storeSettings: StoreSettings;
  onUpdateStoreSettings: (next: StoreSettings) => void;
  onResetStoreSettings: () => void;
  coupons: StoreCoupon[];
  onAddCoupon: (coupon: StoreCoupon) => void;
  birthdayProfile: BirthdayProfile | null;
  adminEmail?: string;
  onSignOut?: () => void;
}

function toSafeHexColor(value: string | undefined, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

export function OwnerControlCenter({
  lang,
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  clickStats,
  clickEvents,
  onResetClickStats,
  orders,
  onUpdateOrderStatus,
  supportMessages,
  onUpdateSupportStatus,
  storeSettings,
  onUpdateStoreSettings,
  onResetStoreSettings,
  coupons,
  onAddCoupon,
  birthdayProfile,
  adminEmail,
  onSignOut,
}: OwnerControlCenterProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const currency = storeSettings.currencySymbol || '৳';

  // Unit profit calculator (BDT defaults)
  const [sellingPrice, setSellingPrice] = useState(550);
  const [productCost, setProductCost] = useState(340);
  const [discountCost, setDiscountCost] = useState(0);
  const [deliveryCost, setDeliveryCost] = useState(80);
  const [otherCost, setOtherCost] = useState(20);

  const estimatedProfit = sellingPrice - productCost - discountCost - deliveryCost - otherCost;
  const marginPct =
    sellingPrice > 0 ? Math.round((estimatedProfit / sellingPrice) * 1000) / 10 : 0;

  // Product Manager form state (Add / Edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodNameBn, setProdNameBn] = useState('');
  const [prodDept, setProdDept] = useState<'Women' | 'Men'>('Women');
  const [prodCollection, setProdCollection] = useState<'New Arrivals' | 'Best Sellers' | 'Signature'>('New Arrivals');
  const [prodCategory, setProdCategory] = useState('Womenswear · Three-Piece');
  const [prodPrice, setProdPrice] = useState(550);
  const [prodSalePrice, setProdSalePrice] = useState<string>('');
  const [prodSizes, setProdSizes] = useState('M, L, XL');
  const [prodColorName, setProdColorName] = useState('Crimson Rose');
  const [prodColorHex, setProdColorHex] = useState('#C1155B');
  const [prodStock, setProdStock] = useState('In stock — ready for dispatch');
  const [prodFabric, setProdFabric] = useState('100% Soft Cotton');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('/assets/products/crimson-embroidered-kurti.jpg');
  const [prodNotice, setProdNotice] = useState('');

  // Campaigns & Notifications
  const [campaignType, setCampaignType] = useState('New Collection Announcement');
  const [targetSegment, setTargetSegment] = useState('All Permitted Subscribers');
  const [notifTitle, setNotifTitle] = useState(
    `Hi {customer_name}, explore what's new at ${storeSettings.siteName}.`
  );
  const [notifBody, setNotifBody] = useState(
    `Curated Men's & Women's arrivals from ${storeSettings.ownerName} in ${storeSettings.businessLocation}: {product_name}. Enjoy {discount} with {coupon_code}.`
  );
  const [previewName, setPreviewName] = useState('');
  const [savedCampaigns, setSavedCampaigns] = useState<
    { id: number; title: string; segment: string; status: string }[]
  >([]);

  const [cotmRecipient, setCotmRecipient] = useState('');
  const [cotmPoints, setCotmPoints] = useState(500);
  const [cotmNote, setCotmNote] = useState('');
  const [cotmApprovedKey, setCotmApprovedKey] = useState('');

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPercent, setNewCouponPercent] = useState(10);
  const [newCouponDesc, setNewCouponDesc] = useState(`${storeSettings.siteName} Special Offer`);
  const [couponNotice, setCouponNotice] = useState('');

  const [settingsSavedNotice, setSettingsSavedNotice] = useState('');

  const sortedClickStats = [...clickStats].sort((a, b) => b.totalClicks - a.totalClicks);
  const totalProductClicks = clickStats.reduce((sum, c) => sum + c.totalClicks, 0);
  const totalAddToCartClicks = clickStats.reduce((sum, c) => sum + c.addToCartClicks, 0);
  const topClickedProduct = sortedClickStats[0] || null;
  const maxClicksForBar = topClickedProduct ? Math.max(1, topClickedProduct.totalClicks) : 1;

  const sessionRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const renderedTitle = notifTitle
    .replaceAll('{customer_name}', previewName.trim() || '{customer_name}')
    .replaceAll('{product_name}', products[0]?.name || 'New Collection')
    .replaceAll('{discount}', 'special offer')
    .replaceAll('{coupon_code}', coupons[0]?.code || '{coupon_code}')
    .replaceAll('{store_name}', storeSettings.siteName);

  const renderedBody = notifBody
    .replaceAll('{customer_name}', previewName.trim() || '{customer_name}')
    .replaceAll('{product_name}', products[0]?.name || 'New Collection')
    .replaceAll('{discount}', 'special offer')
    .replaceAll('{coupon_code}', coupons[0]?.code || '{coupon_code}')
    .replaceAll('{store_name}', storeSettings.siteName);

  function handleSaveDraftCampaign(e: React.FormEvent) {
    e.preventDefault();
    setSavedCampaigns((prev) => [
      {
        id: prev.length + 1,
        title: notifTitle,
        segment: targetSegment,
        status: 'Draft Saved · HTTPS + VAPID/FCM Keys Required for Live Dispatch',
      },
      ...prev,
    ]);
  }

  function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newCouponCode.trim().toUpperCase();
    if (!cleaned) return;
    onAddCoupon({
      code: cleaned,
      percentOff: Math.max(1, Math.min(90, newCouponPercent)),
      description: newCouponDesc.trim() || `${storeSettings.siteName} Voucher`,
    });
    setCouponNotice(
      lang === 'bn'
        ? `ভাউচার ${cleaned} (${newCouponPercent}% ছাড়) কার্ট ও চেকআউটের জন্য চালু হয়েছে।`
        : `Voucher ${cleaned} (${newCouponPercent}% off) activated for Cart & Checkout.`
    );
    setNewCouponCode('');
  }

  function handleApproveCotm(e: React.FormEvent) {
    e.preventDefault();
    if (!cotmRecipient.trim()) return;
    const slug = cotmRecipient.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
    setCotmApprovedKey(`cotm_2026-12_${slug}`);
  }

  type UploadImageSettingField =
    | 'customLogoUrl'
    | 'ownerAvatarUrl'
    | 'heroImageUrl'
    | 'storyImageUrl'
    | 'collectionWomenImage'
    | 'collectionMenImage'
    | 'collectionNewArrivalsImage'
    | 'collectionOffersImage'
    | 'themeBackgroundImageUrl';

  const [uploadStatusMsg, setUploadStatusMsg] = useState('');

  function appendToMediaLibrary(items: MediaGalleryItem[], base: StoreSettings): StoreSettings {
    const existingUrls = new Set((base.mediaLibrary || []).map((m) => m.url));
    const uniqueNew = items.filter((item) => !existingUrls.has(item.url));
    return {
      ...base,
      mediaLibrary: [...uniqueNew, ...(base.mediaLibrary || [])].slice(0, 36),
    };
  }

  async function handleFileUploadToSetting(
    e: React.ChangeEvent<HTMLInputElement>,
    field: UploadImageSettingField
  ) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxDim =
      field === 'ownerAvatarUrl' || field === 'customLogoUrl' ? 480 : 1000;

    try {
      const dataUrl = await compressGalleryImage(file, { maxDimension: maxDim, quality: 0.84 });
      const galleryEntry: MediaGalleryItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: file.name.replace(/\.[^.]+$/, '') || field,
        url: dataUrl,
        addedAt: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };

      const next: StoreSettings = appendToMediaLibrary([galleryEntry], {
        ...storeSettings,
        [field]: dataUrl,
        ...(field === 'customLogoUrl' ? { logoMode: 'custom' as LogoMode } : {}),
      });
      onUpdateStoreSettings(next);

      const okMsg =
        lang === 'bn'
          ? `গ্যালারি থেকে “${galleryEntry.label}” আপলোড ও সেভ সম্পন্ন হয়েছে।`
          : `Uploaded “${galleryEntry.label}” from gallery and applied live.`;
      setSettingsSavedNotice(okMsg);
      setUploadStatusMsg(okMsg);
    } catch {
      const errMsg =
        lang === 'bn'
          ? 'ছবিটি প্রসেস করা যায়নি। অনুগ্রহ করে JPG/PNG/WebP ছবি নির্বাচন করুন।'
          : 'Unable to process selected image file. Please try another photo.';
      setUploadStatusMsg(errMsg);
    }
  }

  async function handleProductImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressGalleryImage(file, { maxDimension: 900, quality: 0.84 });
      setProdImage(dataUrl);
      const entry: MediaGalleryItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: prodName.trim() || file.name.replace(/\.[^.]+$/, '') || 'Product Photo',
        url: dataUrl,
        addedAt: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };
      onUpdateStoreSettings(appendToMediaLibrary([entry], storeSettings));
      setProdNotice(
        lang === 'bn'
          ? 'গ্যালারি থেকে প্রোডাক্টের ছবি আপলোড হয়েছে। নিচে “প্রোডাক্ট সেভ/যোগ করুন” বাটনে চাপুন।'
          : 'Product photo uploaded from gallery. Click Save/Add Product below to publish.'
      );
    } catch {
      setProdNotice(
        lang === 'bn'
          ? 'ছবি আপলোড ব্যর্থ হয়েছে। অনুগ্রহ করে অন্য ছবি চেষ্টা করুন।'
          : 'Failed to process product photo.'
      );
    }
  }

  async function handleQuickRowPhotoUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    product: CatalogItem
  ) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressGalleryImage(file, { maxDimension: 900, quality: 0.84 });
      onUpdateProduct({ ...product, image: dataUrl });
      const entry: MediaGalleryItem = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: product.name,
        url: dataUrl,
        addedAt: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
          month: 'short',
          day: 'numeric',
        }),
      };
      onUpdateStoreSettings(appendToMediaLibrary([entry], storeSettings));
      setProdNotice(
        lang === 'bn'
          ? `“${product.nameBn || product.name}”-এর নতুন ফটো গ্যালারি থেকে পরিবর্তন করা হয়েছে।`
          : `Updated photo for “${product.name}” straight from gallery.`
      );
    } catch {
      setProdNotice(
        lang === 'bn' ? 'ফটো পরিবর্তন করা যায়নি।' : 'Unable to replace product photo.'
      );
    }
  }

  async function handleMultiGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    const processed: MediaGalleryItem[] = [];
    for (const file of files) {
      try {
        const dataUrl = await compressGalleryImage(file, { maxDimension: 960, quality: 0.83 });
        processed.push({
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: file.name.replace(/\.[^.]+$/, '') || 'Gallery Photo',
          url: dataUrl,
          addedAt: new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
            month: 'short',
            day: 'numeric',
          }),
        });
      } catch {
        // skip unreadable file
      }
    }
    if (processed.length > 0) {
      onUpdateStoreSettings(appendToMediaLibrary(processed, storeSettings));
      setUploadStatusMsg(
        lang === 'bn'
          ? `গ্যালারি থেকে ${processed.length} টি ছবি মিডিয়া লাইব্রেরিতে যুক্ত হয়েছে।`
          : `Added ${processed.length} photo(s) from device gallery to Media Library.`
      );
    } else {
      setUploadStatusMsg(
        lang === 'bn'
          ? 'নির্বাচিত ছবিগুলো প্রসেস করা যায়নি। অনুগ্রহ করে JPG, PNG বা WebP ছবি ব্যবহার করুন।'
          : 'Selected image files could not be processed. Please use JPG, PNG, or WebP images.'
      );
    }
  }

  function applyMediaToTarget(url: string, target: UploadImageSettingField | 'productForm') {
    if (target === 'productForm') {
      setProdImage(url);
      setSection('products');
      setProdNotice(
        lang === 'bn'
          ? 'গ্যালারি থেকে ছবি নির্বাচন করা হয়েছে। এখন প্রোডাক্ট তথ্য দিয়ে সেভ করুন।'
          : 'Selected photo from gallery for the product form.'
      );
      return;
    }
    onUpdateStoreSettings({
      ...storeSettings,
      [target]: url,
      ...(target === 'customLogoUrl' ? { logoMode: 'custom' as LogoMode } : {}),
    });
    setUploadStatusMsg(
      lang === 'bn' ? 'গ্যালারির ছবিটি সফলভাবে সেট করা হয়েছে।' : 'Gallery photo applied successfully.'
    );
  }

  function startEditProduct(p: CatalogItem) {
    setEditingId(p.id);
    setProdName(p.name);
    setProdNameBn(p.nameBn || '');
    setProdDept(p.department);
    setProdCollection(p.collection);
    setProdCategory(p.categoryLabel);
    setProdPrice(p.price);
    setProdSalePrice(typeof p.salePrice === 'number' ? String(p.salePrice) : '');
    setProdSizes(p.sizes.join(', '));
    setProdColorName(p.colors[0]?.name || 'Standard');
    setProdColorHex(p.colors[0]?.hex || '#C1155B');
    setProdStock(p.stockStatus);
    setProdFabric(p.fabric);
    setProdDesc(p.description);
    setProdImage(p.image);
    setProdNotice('');
  }

  function resetProductForm() {
    setEditingId(null);
    setProdName('');
    setProdNameBn('');
    setProdPrice(550);
    setProdSalePrice('');
    setProdSizes('M, L, XL');
    setProdDesc('');
    setProdImage('/assets/products/crimson-embroidered-kurti.jpg');
  }

  function handleProductFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prodName.trim()) return;
    const slug = prodName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const parsedSizes = prodSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedSale = prodSalePrice.trim() !== '' ? Number(prodSalePrice) : undefined;

    const itemPayload: CatalogItem = {
      id: editingId ?? Date.now(),
      slug: slug || `item-${Date.now()}`,
      name: prodName.trim(),
      nameBn: prodNameBn.trim() || undefined,
      department: prodDept,
      collection: prodCollection,
      categoryLabel: prodCategory.trim() || `${prodDept}'s Collection`,
      price: Math.max(1, Number(prodPrice)),
      salePrice: parsedSale && parsedSale > 0 ? parsedSale : undefined,
      sizes: parsedSizes.length > 0 ? parsedSizes : ['Free Size'],
      colors: [{ name: prodColorName.trim() || 'Default', hex: prodColorHex }],
      stockStatus: prodStock.trim() || 'In stock',
      fabric: prodFabric.trim() || 'Cotton',
      description: prodDesc.trim() || prodName.trim(),
      image: prodImage.trim() || '/assets/products/crimson-embroidered-kurti.jpg',
      imageAlt: prodName.trim(),
    };

    if (editingId !== null) {
      onUpdateProduct(itemPayload);
      setProdNotice(
        lang === 'bn'
          ? `“${itemPayload.name}” আপডেট করা হয়েছে।`
          : `Updated “${itemPayload.name}”.`
      );
    } else {
      onAddProduct(itemPayload);
      setProdNotice(
        lang === 'bn'
          ? `নতুন প্রোডাক্ট “${itemPayload.name}” দোকানে যুক্ত করা হয়েছে।`
          : `Added “${itemPayload.name}” to catalog.`
      );
    }
    resetProductForm();
  }

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
      <div className="border border-[#F4F3EE]/12 bg-[#0E0E12] grid grid-cols-1 lg:grid-cols-12 min-h-[720px] shadow-2xl">
        {/* Luxury Obsidian Admin Sidebar */}
        <aside className="lg:col-span-3 bg-[#111115] text-[#F4F3EE] p-5 flex flex-col border-b lg:border-b-0 lg:border-r border-[#F4F3EE]/10">
          <div className="pb-5 mb-5 border-b border-[#F4F3EE]/10 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <BrandLogo
                mode={storeSettings.logoMode}
                customLogoUrl={storeSettings.customLogoUrl}
                siteName={storeSettings.siteName}
                variant="drawer"
              />
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                title={lang === 'bn' ? 'লাইভ ওয়েবসাইট দেখুন' : 'View Live Store'}
                className="w-8 h-8 border border-[#F4F3EE]/14 bg-[#17171C] hover:border-[#6BB0A1] text-[#B3B4AE] hover:text-[#6BB0A1] flex items-center justify-center transition-colors shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <div className="relative w-11 h-11 bg-[#17171C] border border-[#F4F3EE]/18 overflow-hidden shrink-0 flex items-center justify-center">
                {storeSettings.ownerAvatarUrl ? (
                  <img
                    src={storeSettings.ownerAvatarUrl}
                    alt={storeSettings.ownerName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-5 h-5 text-[#6BB0A1]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#F4F3EE] truncate">
                  {storeSettings.ownerName}
                </p>
                <label className="inline-flex items-center gap-1 text-[11px] text-[#6BB0A1] hover:text-[#F4F3EE] cursor-pointer transition-colors">
                  <Camera className="w-3 h-3 text-[#C1155B]" />
                  <span>
                    {lang === 'bn' ? 'প্রোফাইল ছবি আপলোড' : 'Upload Profile Pic'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUploadToSetting(e, 'ownerAvatarUrl')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <p className="text-[11px] text-[#B3B4AE] flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-[#C1155B] shrink-0" />
              <span className="truncate">{storeSettings.businessLocation}</span>
            </p>
          </div>
          <nav
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1"
            aria-label="Owner Admin Sections"
          >
            {ADMIN_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`text-left px-3 py-2.5 text-xs transition-all duration-150 flex items-center justify-between gap-2 ${
                  section === item.id
                    ? 'bg-[#C1155B] text-[#F4F3EE] font-semibold'
                    : 'text-[#B3B4AE] hover:bg-[#19191F] hover:text-[#F4F3EE]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {renderNavIcon(item.id)}
                  <span className="truncate">{lang === 'bn' ? item.labelBn : item.labelEn}</span>
                </span>
                {item.id === 'orders' && orders.length > 0 && (
                  <span className="text-[10px] bg-[#0C0C0E]/60 px-1.5 py-0.5 tabular-nums shrink-0">
                    {orders.length}
                  </span>
                )}
                {item.id === 'click-analytics' && totalProductClicks > 0 && (
                  <span className="text-[10px] bg-[#0C0C0E]/60 px-1.5 py-0.5 tabular-nums shrink-0">
                    {totalProductClicks}
                  </span>
                )}
              </button>
            ))}
          </nav>
          {(adminEmail || onSignOut) && (
            <div className="mt-auto pt-6">
              <div className="pt-4 border-t border-[#F4F3EE]/10 space-y-2.5">
                {adminEmail && (
                  <div className="flex items-center gap-2 text-[11px] text-[#B3B4AE] min-w-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#6BB0A1] shrink-0" />
                    <span className="truncate" title={adminEmail}>
                      {adminEmail}
                    </span>
                  </div>
                )}
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full px-3 py-2.5 bg-[#17171C] border border-[#F4F3EE]/14 hover:border-[#C1155B] text-[#F4F3EE] hover:text-[#C1155B] text-xs font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'অ্যাডমিন লগআউট' : 'Sign Out'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Elevated Luxury Charcoal Main Workspace */}
        <div className="lg:col-span-9 bg-[#141418] text-[#F4F3EE] p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F4F3EE]/10">
            <div className="text-xs text-[#B3B4AE]">
              <span className="text-[#6BB0A1] font-medium">{storeSettings.siteName}</span>
              <span className="mx-2 text-[#F4F3EE]/25">/</span>
              <span className="text-[#F4F3EE]">
                {(() => {
                  const found = ADMIN_NAV.find((n) => n.id === section);
                  return found ? (lang === 'bn' ? found.labelBn : found.labelEn) : section;
                })()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSection('settings')}
                className="px-3 py-1.5 bg-[#1C1C22] border border-[#F4F3EE]/12 hover:border-[#6BB0A1] text-[11px] font-medium text-[#F4F3EE] transition-colors inline-flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5 text-[#6BB0A1]" />
                <span>{lang === 'bn' ? 'সব এডিট করুন' : 'Edit Site'}</span>
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#1C1C22] border border-[#F4F3EE]/12 hover:border-[#C1155B] text-[11px] font-medium text-[#F4F3EE] transition-colors inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#C1155B]" />
                <span>{lang === 'bn' ? 'লাইভ সাইট' : 'Live Site'}</span>
              </a>
            </div>
          </div>
          {/* OVERVIEW SECTION */}
          {section === 'overview' && (
            <>
              <div className="border-b border-[#F4F3EE]/12 pb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                    {storeSettings.siteName} · {storeSettings.siteTagline}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4F3EE]">
                    {lang === 'bn'
                      ? 'ব্যবসা, অর্ডার ও কাস্টমার ক্লিক ড্যাশবোর্ড'
                      : 'Business, Orders & Click Analytics Overview'}
                  </h2>
                </div>
                <span className="text-xs text-[#B3B4AE]">
                  {lang === 'bn' ? 'স্বত্বাধিকারী:' : 'Owner:'}{' '}
                  <strong className="text-[#F4F3EE]">{storeSettings.ownerName}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}
                  </span>
                  <p className="font-serif text-3xl text-[#F4F3EE] mt-1">{orders.length}</p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'মোট বিক্রি' : 'Order Revenue'}
                  </span>
                  <p className="font-serif text-3xl text-[#6BB0A1] mt-1">
                    {currency}
                    {sessionRevenue.toLocaleString()}
                  </p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'প্রোডাক্ট ক্লিক' : 'Product Clicks'}
                  </span>
                  <p className="font-serif text-3xl text-[#C1155B] mt-1">
                    {totalProductClicks}
                  </p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'মোট প্রোডাক্ট' : 'Catalog Items'}
                  </span>
                  <p className="font-serif text-3xl text-[#F4F3EE] mt-1">{products.length}</p>
                </div>
              </div>

              {/* Most Clicked Products Highlight */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6BB0A1]">
                    <MousePointerClick className="w-4 h-4" />
                    <span>
                      {lang === 'bn'
                        ? 'কাস্টমার সবচেয়ে বেশি কোন প্রোডাক্টে ক্লিক করছে'
                        : 'Most Clicked Products by Customers'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('click-analytics')}
                    className="text-xs text-[#C1155B] hover:underline font-medium"
                  >
                    {lang === 'bn' ? 'বিস্তারিত ক্লিক রিপোর্ট →' : 'Full Click Report →'}
                  </button>
                </div>

                {sortedClickStats.length === 0 ? (
                  <p className="text-xs text-[#B3B4AE]">
                    {lang === 'bn'
                      ? 'এখনো কোনো প্রোডাক্ট ক্লিক রেকর্ড হয়নি। কাস্টমার কোনো প্রোডাক্টে ক্লিক করলেই তার হিসাব এখানে স্বয়ংক্রিয়ভাবে জমা হবে।'
                      : 'No product clicks recorded yet. As customers click, preview, or add garments to their cart, real click counts populate here automatically.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {sortedClickStats.slice(0, 5).map((stat, idx) => (
                      <div key={stat.productId} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#F4F3EE]">
                            #{idx + 1} · {stat.productName}
                          </span>
                          <span className="tabular-nums text-[#6BB0A1] font-semibold">
                            {stat.totalClicks} {lang === 'bn' ? 'বার ক্লিক' : 'clicks'} ·{' '}
                            {stat.addToCartClicks} {lang === 'bn' ? 'কার্ট' : 'cart'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#18181B]">
                          <div
                            className="h-full bg-[#C1155B]"
                            style={{
                              width: `${Math.max(
                                6,
                                Math.round((stat.totalClicks / maxClicksForBar) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Unit Profit Margin Calculator */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6BB0A1]">
                  <TrendingUp className="w-4 h-4" />
                  <span>
                    {lang === 'bn'
                      ? `প্রতি পিস লাভের হিসাব (${currency})`
                      : `Unit Profit Margin Calculator (${currency})`}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#B3B4AE]">
                      {lang === 'bn' ? `বিক্রয়মূল্য (${currency})` : `Selling Price (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B3B4AE]">
                      {lang === 'bn' ? `ক্রয়মূল্য (${currency})` : `Product Cost (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={productCost}
                      onChange={(e) => setProductCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B3B4AE]">
                      {lang === 'bn' ? `ছাড় (${currency})` : `Discount (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={discountCost}
                      onChange={(e) => setDiscountCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B3B4AE]">
                      {lang === 'bn' ? `ডেলিভারি (${currency})` : `Delivery (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={deliveryCost}
                      onChange={(e) => setDeliveryCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B3B4AE]">
                      {lang === 'bn' ? `অন্যান্য (${currency})` : `Other (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={otherCost}
                      onChange={(e) => setOtherCost(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F4F3EE]/10 tabular-nums">
                  <div className="p-4 bg-[#18181B]">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                      {lang === 'bn' ? 'মোট বিক্রয়' : 'Gross Revenue'}
                    </span>
                    <p className="font-serif text-2xl text-[#F4F3EE]">
                      {currency}
                      {sellingPrice.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-[#18181B]">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                      {lang === 'bn' ? 'নেট বিক্রয়' : 'Net Sales'}
                    </span>
                    <p className="font-serif text-2xl text-[#F4F3EE]">
                      {currency}
                      {(sellingPrice - discountCost).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-[#C1155B] text-[#F4F3EE]">
                    <span className="text-[11px] uppercase tracking-[0.08em] text-[#F4F3EE]/85">
                      {lang === 'bn'
                        ? `আনুমানিক লাভ (${marginPct}%)`
                        : `Estimated Profit (${marginPct}%)`}
                    </span>
                    <p className="font-serif text-2xl">
                      {currency}
                      {estimatedProfit.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CUSTOMER CLICK ANALYTICS SECTION */}
          {section === 'click-analytics' && (
            <div className="space-y-6">
              <div className="border-b border-[#F4F3EE]/12 pb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? 'কাস্টমার আচরণ ও জনপ্রিয়তা বিশ্লেষণ'
                      : 'Customer Product Click & Interest Tracker'}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4F3EE]">
                    {lang === 'bn'
                      ? 'কোন প্রোডাক্টে কয়বার ক্লিক হয়েছে'
                      : 'Product Click Leaderboard'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onResetClickStats}
                  className="inline-flex items-center gap-1.5 border border-[#F4F3EE]/20 px-3.5 py-2 text-xs text-[#B3B4AE] hover:text-[#F4F3EE] hover:border-[#C1155B]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'ডেটা রিসেট করুন' : 'Reset Click Data'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'সর্বমোট প্রোডাক্ট ক্লিক' : 'Total Clicks Recorded'}
                  </span>
                  <p className="font-serif text-3xl text-[#C1155B] mt-1">{totalProductClicks}</p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'শীর্ষ পছন্দের প্রোডাক্ট' : 'Most Clicked Garment'}
                  </span>
                  <p className="font-serif text-xl text-[#F4F3EE] mt-1 truncate">
                    {topClickedProduct ? topClickedProduct.productName : '—'}
                  </p>
                  <p className="text-xs text-[#6BB0A1]">
                    {topClickedProduct
                      ? `${topClickedProduct.totalClicks} ${lang === 'bn' ? 'বার ক্লিক' : 'clicks'}`
                      : lang === 'bn'
                        ? 'এখনো কোনো ক্লিক নেই'
                        : 'Awaiting visits'}
                  </p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                    {lang === 'bn' ? 'অ্যাড টু কার্ট ক্লিক' : 'Add-to-Cart Actions'}
                  </span>
                  <p className="font-serif text-3xl text-[#6BB0A1] mt-1">
                    {totalAddToCartClicks}
                  </p>
                </div>
              </div>

              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 overflow-x-auto space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                  <BarChart3 className="w-4 h-4" />
                  <span>
                    {lang === 'bn'
                      ? 'সবচেয়ে বেশি ক্লিক অনুযায়ী প্রোডাক্ট তালিকা'
                      : 'Ranked by Highest Clicks'}
                  </span>
                </div>
                {sortedClickStats.length === 0 ? (
                  <p className="text-sm text-[#B3B4AE] py-4">
                    {lang === 'bn'
                      ? 'কাস্টমাররা শপে ঢুকে প্রোডাক্ট দেখলে বা Quick View / Add to Cart-এ ক্লিক করলেই এই টেবিল ও গ্রাফ অটোমেটিক আপডেট হবে।'
                      : 'When visitors browse products, open Quick View, or click Add to Cart, exact click counts accumulate here.'}
                  </p>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#F4F3EE]/12 text-[#B3B4AE] uppercase">
                        <th className="py-2.5 pr-4">#</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'প্রোডাক্ট' : 'Product'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'মোট ক্লিক' : 'Total Clicks'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'ডিটেইল ভিউ' : 'Detail Views'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'কুইক ভিউ' : 'Quick Views'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'ব্যাগে যোগ' : 'Add to Cart'}</th>
                        <th className="py-2.5">{lang === 'bn' ? 'সর্বশেষ ক্লিক' : 'Last Clicked'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedClickStats.map((stat, index) => (
                        <tr key={stat.productId} className="border-b border-[#F4F3EE]/10 tabular-nums">
                          <td className="py-3 pr-4 font-bold text-[#C1155B]">#{index + 1}</td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={stat.image}
                                alt={stat.productName}
                                referrerPolicy="no-referrer"
                                className="w-9 h-11 object-cover bg-[#18181B] shrink-0"
                              />
                              <div>
                                <p className="font-medium text-[#F4F3EE]">{stat.productName}</p>
                                <p className="text-[11px] text-[#B3B4AE]">{stat.department}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 font-bold text-[#F4F3EE]">{stat.totalClicks}</td>
                          <td className="py-3 pr-4 text-[#B3B4AE]">{stat.viewClicks}</td>
                          <td className="py-3 pr-4 text-[#B3B4AE]">{stat.quickViewClicks}</td>
                          <td className="py-3 pr-4 text-[#6BB0A1] font-semibold">
                            {stat.addToCartClicks}
                          </td>
                          <td className="py-3 text-[#B3B4AE]">{stat.lastClickedAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#B3B4AE]">
                  {lang === 'bn' ? 'সাম্প্রতিক কাস্টমার ক্লিক লগ' : 'Recent Customer Click Activity'}
                </h3>
                {clickEvents.length === 0 ? (
                  <p className="text-xs text-[#B3B4AE]">
                    {lang === 'bn' ? 'এখনো কোনো অ্যাক্টিভিটি লগ নেই।' : 'No recent activity logged.'}
                  </p>
                ) : (
                  <div className="divide-y divide-[#F4F3EE]/10 text-xs max-h-60 overflow-y-auto">
                    {clickEvents.slice(0, 20).map((ev) => (
                      <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
                        <span>
                          <strong className="text-[#6BB0A1] uppercase mr-2">
                            {ev.action === 'view'
                              ? lang === 'bn'
                                ? 'ভিউ'
                                : 'VIEW'
                              : ev.action === 'quick_view'
                                ? lang === 'bn'
                                  ? 'কুইক ভিউ'
                                  : 'QUICK VIEW'
                                : lang === 'bn'
                                  ? 'কার্ট'
                                  : 'CART'}
                          </strong>
                          <span className="text-[#F4F3EE]">{ev.productName}</span>
                        </span>
                        <span className="text-[#B3B4AE] tabular-nums">{ev.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT SECTION (ALL ORDERS ROUTE HERE) */}
          {section === 'orders' && (
            <div className="space-y-5">
              <div className="border-b border-[#F4F3EE]/12 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                  {lang === 'bn'
                    ? 'ওয়েবসাইটের সমস্ত অর্ডার এখানে জমা হয়'
                    : 'Admin Order Dispatch & Verification'}
                </p>
                <h2 className="font-serif text-3xl text-[#F4F3EE]">
                  {lang === 'bn' ? 'অর্ডার ম্যানেজমেন্ট' : 'Orders (Admin Panel)'}
                </h2>
              </div>

              {orders.length === 0 ? (
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 text-sm text-[#B3B4AE]">
                  {lang === 'bn'
                    ? 'এখনো কোনো কাস্টমার অর্ডার জমা হয়নি। কোনো কাস্টমার চেকআউট থেকে অর্ডার করলেই ক্রেতার নাম, ফোন, ঠিকানা ও পণ্যের তালিকা সহ এখানে সাথে সাথে চলে আসবে।'
                    : 'No orders have been submitted yet. Every order placed on Checkout arrives here immediately with full customer contact details and status controls.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.orderNumber}
                      className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F3EE]/10 pb-3">
                        <div>
                          <span className="font-mono text-sm font-bold text-[#6BB0A1]">
                            {ord.orderNumber}
                          </span>
                          <span className="text-[#B3B4AE] ml-3">{ord.timestamp || ord.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#B3B4AE]">
                            {lang === 'bn' ? 'স্ট্যাটাস:' : 'Status:'}
                          </span>
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(ord.orderNumber, e.target.value as OrderStatus)
                            }
                            className="px-3 py-1.5 bg-[#18181B] border border-[#C1155B]/60 text-[#F4F3EE] font-semibold"
                          >
                            {ORDER_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1 text-[#B3B4AE]">
                          <p>
                            <strong className="text-[#F4F3EE]">
                              {lang === 'bn' ? 'ক্রেতা:' : 'Customer:'}
                            </strong>{' '}
                            {ord.customerName}
                          </p>
                          <p>
                            <strong className="text-[#F4F3EE]">
                              {lang === 'bn' ? 'ফোন:' : 'Phone:'}
                            </strong>{' '}
                            <span className="text-[#6BB0A1] font-medium">
                              {ord.customerPhone || '—'}
                            </span>
                          </p>
                          <p>
                            <strong className="text-[#F4F3EE]">
                              {lang === 'bn' ? 'ঠিকানা:' : 'Address:'}
                            </strong>{' '}
                            {ord.deliveryAddress}, {ord.city}
                          </p>
                          <p>
                            <strong className="text-[#F4F3EE]">
                              {lang === 'bn' ? 'পেমেন্ট:' : 'Payment:'}
                            </strong>{' '}
                            {ord.paymentMethod}
                          </p>
                          {ord.orderNote && (
                            <p>
                              <strong className="text-[#F4F3EE]">Note:</strong> {ord.orderNote}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5 bg-[#18181B] p-3 border border-[#F4F3EE]/10">
                          {ord.items.map((item) => (
                            <div
                              key={`${item.product.id}-${item.size}-${item.color}`}
                              className="flex justify-between gap-2 tabular-nums"
                            >
                              <span>
                                {item.product.name} ({item.size}, {item.color}) × {item.quantity}
                              </span>
                              <span className="font-medium">
                                {currency}
                                {(
                                  (item.product.salePrice ?? item.product.price) * item.quantity
                                ).toLocaleString()}
                              </span>
                            </div>
                          ))}
                          <div className="border-t border-[#F4F3EE]/10 pt-2 flex justify-between font-bold text-sm text-[#6BB0A1] tabular-nums">
                            <span>{lang === 'bn' ? 'মোট প্রদেয়' : 'Total Payable'}</span>
                            <span>
                              {currency}
                              {ord.total.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS DIRECTORY DERIVED FROM ORDERS */}
          {section === 'customers' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#F4F3EE]">
                {lang === 'bn' ? 'কাস্টমার তালিকা' : 'Customers'}
              </h2>
              {orders.length === 0 ? (
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 text-sm text-[#B3B4AE]">
                  {lang === 'bn'
                    ? 'কোনো কাস্টমার অর্ডার পাওয়া যায়নি। আসল অর্ডার সম্পন্ন হলে কাস্টমারের নাম, ফোন ও ডেলিভারি জেলা এখানে স্বয়ংক্রিয়ভাবে যুক্ত হবে।'
                    : 'No verified customer orders recorded yet. Real customer contacts appear here automatically after checkout.'}
                </div>
              ) : (
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#F4F3EE]/12 text-[#B3B4AE] uppercase">
                        <th className="py-2 pr-4">{lang === 'bn' ? 'নাম' : 'Customer'}</th>
                        <th className="py-2 pr-4">{lang === 'bn' ? 'ফোন' : 'Phone'}</th>
                        <th className="py-2 pr-4">{lang === 'bn' ? 'জেলা' : 'City'}</th>
                        <th className="py-2 pr-4">{lang === 'bn' ? 'অর্ডার নং' : 'Order'}</th>
                        <th className="py-2">{lang === 'bn' ? 'মোট' : 'Total'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord.orderNumber} className="border-b border-[#F4F3EE]/10 tabular-nums">
                          <td className="py-2.5 pr-4 font-medium">{ord.customerName}</td>
                          <td className="py-2.5 pr-4 text-[#6BB0A1]">{ord.customerPhone}</td>
                          <td className="py-2.5 pr-4 text-[#B3B4AE]">{ord.city}</td>
                          <td className="py-2.5 pr-4">{ord.orderNumber}</td>
                          <td className="py-2.5">
                            {currency}
                            {ord.total.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS MANAGEMENT CRUD */}
          {(section === 'products' || section === 'inventory') && (
            <div className="space-y-6">
              <div className="border-b border-[#F4F3EE]/12 pb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? 'মেইন প্রোডাক্ট যুক্ত, পরিবর্তন বা ডিলিট করুন'
                      : 'Add, Edit, Upload Image, or Remove Products'}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4F3EE]">
                    {lang === 'bn'
                      ? `প্রোডাক্ট ক্যাটালগ (${products.length} টি)`
                      : `Catalog Manager (${products.length} items)`}
                  </h2>
                </div>
              </div>

              <form
                onSubmit={handleProductFormSubmit}
                className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                    <PackagePlus className="w-4 h-4" />
                    <span>
                      {editingId !== null
                        ? lang === 'bn'
                          ? 'প্রোডাক্ট এডিট করুন'
                          : 'Edit Selected Product'
                        : lang === 'bn'
                          ? 'নতুন মেইন প্রোডাক্ট যোগ করুন'
                          : 'Add New Store Product'}
                    </span>
                  </div>
                  {editingId !== null && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="text-[#B3B4AE] hover:text-[#F4F3EE] underline"
                    >
                      {lang === 'bn' ? 'বাতিল করুন' : 'Cancel Edit'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'প্রোডাক্টের নাম (English)' : 'Product Name (English)'}
                    </span>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Crimson Embroidered Kurti"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'বাংলা নাম (ঐচ্ছিক)' : 'Product Name (Bangla Optional)'}
                    </span>
                    <input
                      type="text"
                      value={prodNameBn}
                      onChange={(e) => setProdNameBn(e.target.value)}
                      placeholder="যেমন: লাল এমব্রয়ডারি কুর্তি"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">{lang === 'bn' ? 'বিভাগ' : 'Department'}</span>
                    <select
                      value={prodDept}
                      onChange={(e) => setProdDept(e.target.value as 'Women' | 'Men')}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    >
                      <option value="Women">Women</option>
                      <option value="Men">Men</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{lang === 'bn' ? 'কালেকশন' : 'Collection'}</span>
                    <select
                      value={prodCollection}
                      onChange={(e) =>
                        setProdCollection(e.target.value as CatalogItem['collection'])
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    >
                      <option value="New Arrivals">New Arrivals</option>
                      <option value="Best Sellers">Best Sellers</option>
                      <option value="Signature">Signature</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? `মূল্য (${currency})` : `Price (${currency})`}
                    </span>
                    <input
                      type="number"
                      required
                      min={1}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? `অফার মূল্য (${currency})` : `Offer Price (${currency})`}
                    </span>
                    <input
                      type="number"
                      value={prodSalePrice}
                      onChange={(e) => setProdSalePrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</span>
                    <input
                      type="text"
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{lang === 'bn' ? 'সাইজ (কমা দিয়ে)' : 'Sizes'}</span>
                    <input
                      type="text"
                      value={prodSizes}
                      onChange={(e) => setProdSizes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">{lang === 'bn' ? 'স্টক তথ্য' : 'Stock Status'}</span>
                    <input
                      type="text"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-20 h-24 bg-[#111111] border border-[#F4F3EE]/15 overflow-hidden shrink-0">
                      <img
                        src={prodImage}
                        alt="Product preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1.5">
                        <span className="font-semibold block text-[#6BB0A1]">
                          {lang === 'bn'
                            ? 'সরাসরি গ্যালারি থেকে প্রোডাক্টের ফটো আপলোড করুন'
                            : 'Upload Product Photo from Device Gallery'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="block w-full text-xs text-[#B3B4AE] file:mr-3 file:py-2 file:px-3.5 file:border-0 file:bg-[#C1155B] file:text-[#F4F3EE] file:font-semibold file:cursor-pointer"
                        />
                      </label>
                      <label className="space-y-1.5">
                        <span className="font-semibold block">
                          {lang === 'bn' ? 'অথবা ছবির লিংক (URL)' : 'Or Image URL'}
                        </span>
                        <input
                          type="text"
                          value={prodImage}
                          onChange={(e) => setProdImage(e.target.value)}
                          className="w-full px-3 py-2 bg-[#111111] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                        />
                      </label>
                    </div>
                  </div>

                  {(storeSettings.mediaLibrary || []).length > 0 && (
                    <div className="pt-2 border-t border-[#F4F3EE]/10 space-y-1.5">
                      <span className="text-[11px] text-[#B3B4AE] block">
                        {lang === 'bn'
                          ? 'অথবা আপনার আপলোড করা গ্যালারি থেকে বাছাই করুন:'
                          : 'Or pick from your uploaded Gallery Library:'}
                      </span>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {(storeSettings.mediaLibrary || []).slice(0, 10).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setProdImage(m.url)}
                            className={`w-12 h-14 shrink-0 border overflow-hidden ${
                              prodImage === m.url ? 'border-[#C1155B]' : 'border-[#F4F3EE]/15'
                            }`}
                            title={m.label}
                          >
                            <img
                              src={m.url}
                              alt={m.label}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">
                    {lang === 'bn' ? 'বিবরণ ও কাপড়ের ধরন' : 'Fabric & Description'}
                  </span>
                  <textarea
                    rows={2}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Product fabric and fit notes…"
                    className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                  />
                </label>

                <button
                  type="submit"
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 font-semibold uppercase tracking-[0.08em]"
                >
                  {editingId !== null
                    ? lang === 'bn'
                      ? 'প্রোডাক্ট সেভ করুন'
                      : 'Update Product'
                    : lang === 'bn'
                      ? 'প্রোডাক্ট যোগ করুন'
                      : 'Add Product'}
                </button>
                {prodNotice && <p className="text-[#6BB0A1]">{prodNotice}</p>}
              </form>

              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#F4F3EE]/12 text-[#B3B4AE] uppercase">
                      <th className="py-2 pr-3">{lang === 'bn' ? 'ছবি' : 'Photo'}</th>
                      <th className="py-2 pr-3">{lang === 'bn' ? 'নাম' : 'Product'}</th>
                      <th className="py-2 pr-3">{lang === 'bn' ? 'বিভাগ' : 'Dept'}</th>
                      <th className="py-2 pr-3">{lang === 'bn' ? 'দাম' : 'Price'}</th>
                      <th className="py-2">{lang === 'bn' ? 'অ্যাকশন ও ফটো বদল' : 'Actions & Photo'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-b border-[#F4F3EE]/10 tabular-nums">
                        <td className="py-2 pr-3">
                          <img
                            src={p.image}
                            alt={p.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-10 h-12 object-cover bg-[#18181B]"
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <p className="font-medium text-[#F4F3EE]">
                            {lang === 'bn' && p.nameBn ? p.nameBn : p.name}
                          </p>
                          <p className="text-[11px] text-[#B3B4AE]">{p.stockStatus}</p>
                        </td>
                        <td className="py-2 pr-3 text-[#B3B4AE]">{p.department}</td>
                        <td className="py-2 pr-3 font-medium">
                          {p.salePrice ? (
                            <span className="text-[#6BB0A1]">
                              {currency}
                              {p.salePrice}{' '}
                              <span className="line-through text-[#B3B4AE]">
                                {currency}
                                {p.price}
                              </span>
                            </span>
                          ) : (
                            <span>
                              {currency}
                              {p.price}
                            </span>
                          )}
                        </td>
                        <td className="py-2">
                          <div className="flex items-center gap-2">
                            <label
                              className="px-2 py-1.5 border border-[#F4F3EE]/20 hover:border-[#C1155B] text-[#F4F3EE] inline-flex items-center gap-1 cursor-pointer"
                              title={
                                lang === 'bn'
                                  ? 'গ্যালারি থেকে ফটো পরিবর্তন করুন'
                                  : 'Replace photo from gallery'
                              }
                            >
                              <Camera className="w-3.5 h-3.5 text-[#C1155B]" />
                              <span className="hidden sm:inline text-[10px]">
                                {lang === 'bn' ? 'ফটো' : 'Photo'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleQuickRowPhotoUpload(e, p)}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => startEditProduct(p)}
                              className="p-1.5 border border-[#F4F3EE]/20 hover:border-[#6BB0A1] text-[#6BB0A1]"
                              aria-label={`Edit ${p.name}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1.5 border border-[#F4F3EE]/20 hover:border-[#C1155B] text-[#C1155B]"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DEDICATED GALLERY, PROFILE PICTURE & THEME STUDIO */}
          {section === 'media-gallery' && (
            <div className="space-y-6">
              <div className="border-b border-[#F4F3EE]/12 pb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? 'মোবাইল বা কম্পিউটারের গ্যালারি থেকে সরাসরি ছবি আপলোড ও সেট করুন'
                      : 'Direct Device Gallery Uploader · Products, Profile, Logo & Theme'}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4F3EE]">
                    {lang === 'bn'
                      ? 'গ্যালারি, প্রোফাইল পিকচার ও থিম এডিটর'
                      : 'Gallery Uploader, Profile & Theme'}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>
                    {lang === 'bn'
                      ? 'গ্যালারি থেকে একসাথে ছবি যোগ করুন'
                      : 'Upload Multiple Photos from Gallery'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiGalleryUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {uploadStatusMsg && (
                <div className="bg-[#111111] border border-[#6BB0A1]/50 px-4 py-3 text-xs text-[#6BB0A1] flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{uploadStatusMsg}</span>
                </div>
              )}

              {/* Owner Profile Picture & Brand Logo Direct Gallery Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#6BB0A1] font-semibold uppercase tracking-[0.08em]">
                      <UserIcon className="w-4 h-4" />
                      <span>
                        {lang === 'bn'
                          ? 'স্বত্বাধিকারীর প্রোফাইল পিকচার'
                          : 'Owner Profile Picture'}
                      </span>
                    </div>
                    {storeSettings.ownerAvatarUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStoreSettings({ ...storeSettings, ownerAvatarUrl: '' })
                        }
                        className="text-[11px] text-[#C1155B] hover:underline"
                      >
                        {lang === 'bn' ? 'মুছে ফেলুন' : 'Remove'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-[#18181B] border border-[#F4F3EE]/15 overflow-hidden shrink-0 flex items-center justify-center">
                      {storeSettings.ownerAvatarUrl ? (
                        <img
                          src={storeSettings.ownerAvatarUrl}
                          alt={storeSettings.ownerName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserIcon className="w-7 h-7 text-[#6BB0A1]" />
                      )}
                    </div>
                    <div className="space-y-2 flex-1">
                      <p className="font-medium text-[#F4F3EE]">{storeSettings.ownerName}</p>
                      <p className="text-[11px] text-[#B3B4AE]">
                        {lang === 'bn'
                          ? 'অ্যাডমিন প্যানেল, যোগাযোগ ও আমাদের সম্পর্কে পেইজে প্রদর্শিত হবে।'
                          : 'Displayed across Owner Admin Panel, Contact Rahi, and About pages.'}
                      </p>
                      <label className="inline-flex items-center gap-1.5 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-3.5 py-2 font-semibold uppercase tracking-[0.06em] cursor-pointer">
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'bn'
                            ? 'গ্যালারি থেকে প্রোফাইল ছবি দিন'
                            : 'Choose from Gallery'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUploadToSetting(e, 'ownerAvatarUrl')}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[#6BB0A1] font-semibold uppercase tracking-[0.08em]">
                      <ImageIcon className="w-4 h-4" />
                      <span>
                        {lang === 'bn' ? 'ওয়েবসাইটের লোগো আপলোড' : 'Brand Logo Upload'}
                      </span>
                    </div>
                    {storeSettings.logoMode !== 'official' && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStoreSettings({ ...storeSettings, logoMode: 'official' })
                        }
                        className="text-[11px] text-[#6BB0A1] hover:underline"
                      >
                        {lang === 'bn' ? 'অফিসিয়াল লোগো ফিরান' : 'Use Official Logo'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 shrink-0">
                      <BrandLogo
                        mode={storeSettings.logoMode}
                        customLogoUrl={storeSettings.customLogoUrl}
                        siteName={storeSettings.siteName}
                        variant="header"
                      />
                    </div>
                    <div className="space-y-2 flex-1">
                      <p className="text-[11px] text-[#B3B4AE]">
                        {lang === 'bn'
                          ? 'গ্যালারি থেকে নতুন লোগো আপলোড করলে হেডার ও ফুটারে সাথে সাথে পরিবর্তন হবে।'
                          : 'Upload any logo photo straight from your gallery to update header & footer.'}
                      </p>
                      <label className="inline-flex items-center gap-1.5 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-3.5 py-2 font-semibold uppercase tracking-[0.06em] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'bn' ? 'গ্যালারি থেকে লোগো দিন' : 'Upload Logo from Gallery'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUploadToSetting(e, 'customLogoUrl')}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Storefront Banners, Collection Covers & Theme Backdrop */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#6BB0A1] font-semibold uppercase tracking-[0.08em]">
                    <Palette className="w-4 h-4" />
                    <span>
                      {lang === 'bn'
                        ? 'হোমপেজ ব্যানার, কালেকশন ও থিম ব্যাকগ্রাউন্ড ছবি'
                        : 'Homepage Banners, Collections & Theme Visuals'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {(
                    [
                      {
                        field: 'heroImageUrl',
                        labelBn: 'হিরো মেইন ব্যানার',
                        labelEn: 'Hero Banner',
                        src: storeSettings.heroImageUrl,
                      },
                      {
                        field: 'storyImageUrl',
                        labelBn: 'ব্র্যান্ড স্টোরি / About ছবি',
                        labelEn: 'Brand Story Image',
                        src: storeSettings.storyImageUrl,
                      },
                      {
                        field: 'collectionWomenImage',
                        labelBn: 'মেয়েদের কালেকশন কার্ড',
                        labelEn: "Women's Card Cover",
                        src: storeSettings.collectionWomenImage,
                      },
                      {
                        field: 'collectionMenImage',
                        labelBn: 'ছেলেদের কালেকশন কার্ড',
                        labelEn: "Men's Card Cover",
                        src: storeSettings.collectionMenImage,
                      },
                      {
                        field: 'collectionNewArrivalsImage',
                        labelBn: 'নতুন কালেকশন কার্ড',
                        labelEn: 'New Arrivals Cover',
                        src: storeSettings.collectionNewArrivalsImage,
                      },
                      {
                        field: 'collectionOffersImage',
                        labelBn: 'স্পেশাল অফার কার্ড',
                        labelEn: 'Special Offers Cover',
                        src: storeSettings.collectionOffersImage,
                      },
                      {
                        field: 'themeBackgroundImageUrl',
                        labelBn: 'থিম ব্যাকগ্রাউন্ড ছবি (ঐচ্ছিক)',
                        labelEn: 'Theme Backdrop (Optional)',
                        src: storeSettings.themeBackgroundImageUrl,
                      },
                    ] as {
                      field: UploadImageSettingField;
                      labelBn: string;
                      labelEn: string;
                      src: string;
                    }[]
                  ).map((slot) => (
                    <div
                      key={slot.field}
                      className="bg-[#18181B] border border-[#F4F3EE]/12 p-3 flex flex-col gap-2.5"
                    >
                      <div className="aspect-[4/3] bg-[#111111] border border-[#F4F3EE]/10 overflow-hidden flex items-center justify-center">
                        {slot.src ? (
                          <img
                            src={slot.src}
                            alt={slot.labelEn}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] text-[#B3B4AE]">
                            {lang === 'bn' ? 'ডিফল্ট থিম' : 'Default Solid'}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-[#F4F3EE] truncate">
                        {lang === 'bn' ? slot.labelBn : slot.labelEn}
                      </p>
                      <div className="flex items-center gap-2 mt-auto">
                        <label className="flex-1 text-center bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-1.5 px-2 font-semibold uppercase tracking-[0.05em] cursor-pointer">
                          <span>{lang === 'bn' ? 'গ্যালারি আপলোড' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileUploadToSetting(e, slot.field)}
                            className="sr-only"
                          />
                        </label>
                        {slot.field === 'themeBackgroundImageUrl' && slot.src && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStoreSettings({
                                ...storeSettings,
                                themeBackgroundImageUrl: '',
                              })
                            }
                            className="px-2 py-1.5 border border-[#F4F3EE]/20 text-[#B3B4AE] hover:text-[#F4F3EE]"
                            aria-label="Clear theme background"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Theme Color Palette & Presets */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? 'লাইভ থিম কালার ও স্টাইল পরিবর্তন'
                      : 'Live Theme Palette & Color Controls'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStoreSettings({
                        ...storeSettings,
                        themeCanvasBg: '#111111',
                        themeSurfaceBg: '#18181B',
                        accentPrimary: '#C1155B',
                        accentSecondary: '#6BB0A1',
                        themeBackgroundImageUrl: '',
                      })
                    }
                    className="text-[11px] text-[#6BB0A1] hover:underline"
                  >
                    {lang === 'bn' ? 'অফিসিয়াল লোগো থিম রিসেট' : 'Reset Official Noir Theme'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      name: lang === 'bn' ? 'অফিসিয়াল নোয়ার × ক্রিমসন' : 'Official Noir × Crimson',
                      canvas: '#111111',
                      surface: '#18181B',
                      primary: '#C1155B',
                      secondary: '#6BB0A1',
                    },
                    {
                      name: lang === 'bn' ? 'ডিপ ফরেস্ট × টিল' : 'Forest Atelier × Teal',
                      canvas: '#0D1714',
                      surface: '#14241F',
                      primary: '#C1155B',
                      secondary: '#A9C4BC',
                    },
                    {
                      name: lang === 'bn' ? 'রয়্যাল চেরি × গোল্ড' : 'Obsidian × Champagne',
                      canvas: '#121212',
                      surface: '#1B1A18',
                      primary: '#B69A68',
                      secondary: '#6BB0A1',
                    },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          themeCanvasBg: preset.canvas,
                          themeSurfaceBg: preset.surface,
                          accentPrimary: preset.primary,
                          accentSecondary: preset.secondary,
                        })
                      }
                      className="px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 hover:border-[#6BB0A1] inline-flex items-center gap-2"
                    >
                      <span
                        className="w-3 h-3 border border-white/25"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span
                        className="w-3 h-3 border border-white/25"
                        style={{ backgroundColor: preset.secondary }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <label className="space-y-1">
                    <span>{lang === 'bn' ? 'মূল ব্যাকগ্রাউন্ড' : 'Canvas Bg'}</span>
                    <div className="flex items-center gap-2 bg-[#18181B] border border-[#F4F3EE]/15 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={toSafeHexColor(storeSettings.themeCanvasBg, '#111111')}
                        onChange={(e) =>
                          onUpdateStoreSettings({ ...storeSettings, themeCanvasBg: e.target.value })
                        }
                        className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="font-mono text-[11px]">{toSafeHexColor(storeSettings.themeCanvasBg, '#111111')}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span>{lang === 'bn' ? 'কার্ড সারফেস' : 'Surface Card'}</span>
                    <div className="flex items-center gap-2 bg-[#18181B] border border-[#F4F3EE]/15 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={toSafeHexColor(storeSettings.themeSurfaceBg, '#18181B')}
                        onChange={(e) =>
                          onUpdateStoreSettings({
                            ...storeSettings,
                            themeSurfaceBg: e.target.value,
                          })
                        }
                        className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="font-mono text-[11px]">{toSafeHexColor(storeSettings.themeSurfaceBg, '#18181B')}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span>{lang === 'bn' ? 'প্রাইমারি অ্যাকসেন্ট' : 'Primary Accent'}</span>
                    <div className="flex items-center gap-2 bg-[#18181B] border border-[#F4F3EE]/15 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={toSafeHexColor(storeSettings.accentPrimary, '#C1155B')}
                        onChange={(e) =>
                          onUpdateStoreSettings({ ...storeSettings, accentPrimary: e.target.value })
                        }
                        className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="font-mono text-[11px]">{toSafeHexColor(storeSettings.accentPrimary, '#C1155B')}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span>{lang === 'bn' ? 'সেকেন্ডারি টিল' : 'Secondary Accent'}</span>
                    <div className="flex items-center gap-2 bg-[#18181B] border border-[#F4F3EE]/15 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={toSafeHexColor(storeSettings.accentSecondary, '#6BB0A1')}
                        onChange={(e) =>
                          onUpdateStoreSettings({
                            ...storeSettings,
                            accentSecondary: e.target.value,
                          })
                        }
                        className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="font-mono text-[11px]">
                        {toSafeHexColor(storeSettings.accentSecondary, '#6BB0A1')}
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Reusable Uploaded Media Gallery */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? `আপনার আপলোড করা গ্যালারি লাইব্রেরি (${(storeSettings.mediaLibrary || []).length})`
                      : `Uploaded Gallery Library (${(storeSettings.mediaLibrary || []).length})`}
                  </h3>
                </div>
                {(storeSettings.mediaLibrary || []).length === 0 ? (
                  <p className="text-[#B3B4AE]">
                    {lang === 'bn'
                      ? 'উপরের যেকোনো আপলোড বাটন থেকে আপনার ফোন বা কম্পিউটারের গ্যালারি থেকে ছবি আপলোড করলে সেগুলো এখানে সংরক্ষিত থাকবে এবং যেকোনো জায়গায় ব্যবহার করতে পারবেন।'
                      : 'Upload photos from your phone or computer gallery above to store them here for 1-click reuse across products, profile, logo, or banners.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(storeSettings.mediaLibrary || []).map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#18181B] border border-[#F4F3EE]/12 p-3 space-y-2.5"
                      >
                        <div className="aspect-[4/3] bg-[#111111] overflow-hidden">
                          <img
                            src={item.url}
                            alt={item.label}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-[#F4F3EE] truncate">{item.label}</p>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStoreSettings({
                                ...storeSettings,
                                mediaLibrary: (storeSettings.mediaLibrary || []).filter(
                                  (m) => m.id !== item.id
                                ),
                              })
                            }
                            className="text-[#B3B4AE] hover:text-[#C1155B]"
                            aria-label={`Delete ${item.label}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => applyMediaToTarget(item.url, 'productForm')}
                            className="py-1 px-2 border border-[#F4F3EE]/15 hover:border-[#6BB0A1] text-[#F4F3EE]"
                          >
                            {lang === 'bn' ? 'প্রোডাক্টে নিন' : 'Use in Product'}
                          </button>
                          <button
                            type="button"
                            onClick={() => applyMediaToTarget(item.url, 'ownerAvatarUrl')}
                            className="py-1 px-2 border border-[#F4F3EE]/15 hover:border-[#6BB0A1] text-[#F4F3EE]"
                          >
                            {lang === 'bn' ? 'প্রোফাইল ছবি' : 'Set Profile Pic'}
                          </button>
                          <button
                            type="button"
                            onClick={() => applyMediaToTarget(item.url, 'customLogoUrl')}
                            className="py-1 px-2 border border-[#F4F3EE]/15 hover:border-[#C1155B] text-[#F4F3EE]"
                          >
                            {lang === 'bn' ? 'লোগো সেট' : 'Set as Logo'}
                          </button>
                          <button
                            type="button"
                            onClick={() => applyMediaToTarget(item.url, 'heroImageUrl')}
                            className="py-1 px-2 border border-[#F4F3EE]/15 hover:border-[#C1155B] text-[#F4F3EE]"
                          >
                            {lang === 'bn' ? 'হিরো ব্যানার' : 'Set Hero'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FULL WEBSITE & LOGO SETTINGS — EDIT EVERYTHING */}
          {section === 'settings' && (
            <div className="space-y-6">
              <div className="border-b border-[#F4F3EE]/12 pb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                    {lang === 'bn'
                      ? 'ওয়েবসাইটের নাম, লোগো, লেখা ও সবকিছু এখান থেকে পরিবর্তন করুন'
                      : 'Complete Website & Storefront Content Controller'}
                  </p>
                  <h2 className="font-serif text-3xl text-[#F4F3EE]">
                    {lang === 'bn'
                      ? 'ওয়েবসাইট ও লোগো সেটিংস (সব এভরিথিং)'
                      : 'Full Website & Logo Settings'}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSection('media-gallery')}
                    className="inline-flex items-center gap-1.5 border border-[#6BB0A1]/50 px-3 py-1.5 text-xs text-[#6BB0A1] hover:text-[#F4F3EE]"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'bn' ? 'গ্যালারি, প্রোফাইল ও থিম স্টুডিও' : 'Gallery, Profile & Theme'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetStoreSettings();
                      setSettingsSavedNotice(
                        lang === 'bn' ? 'ডিফল্ট সেটিংস ফিরিয়ে আনা হয়েছে।' : 'Restored defaults.'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#F4F3EE]/20 px-3 py-1.5 text-xs text-[#B3B4AE] hover:text-[#F4F3EE]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'ডিফল্ট রিসেট' : 'Reset Defaults'}</span>
                  </button>
                </div>
              </div>

              {/* 1. Brand Logo Option */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                      <ImageIcon className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'লোগো অপশন' : 'Brand Logo Option'}</span>
                    </div>
                    <p className="text-[#B3B4AE]">
                      {lang === 'bn'
                        ? 'অফিসিয়াল লোগো অথবা আপনার পছন্দের নতুন লোগো আপলোড করুন।'
                        : 'Select official SC emblem, upload a custom file, or display wordmark.'}
                    </p>
                  </div>
                  <div className="bg-[#111111] border border-[#F4F3EE]/15 px-4 py-2">
                    <BrandLogo
                      mode={storeSettings.logoMode}
                      customLogoUrl={storeSettings.customLogoUrl}
                      siteName={storeSettings.siteName}
                      variant="header"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'official', label: lang === 'bn' ? 'অফিসিয়াল লোগো' : 'Official Logo' },
                      {
                        id: 'custom',
                        label: lang === 'bn' ? 'নতুন লোগো আপলোড / URL' : 'Custom Upload / URL',
                      },
                      { id: 'wordmark', label: lang === 'bn' ? 'টেক্সট ওয়ার্ডমার্ক' : 'Wordmark' },
                    ] as { id: LogoMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateStoreSettings({ ...storeSettings, logoMode: opt.id })
                      }
                      className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                        storeSettings.logoMode === opt.id
                          ? 'bg-[#C1155B] border-[#C1155B] text-[#F4F3EE]'
                          : 'bg-[#18181B] border-[#F4F3EE]/15 text-[#B3B4AE] hover:text-[#F4F3EE]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {storeSettings.logoMode === 'custom' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <label className="space-y-1">
                      <span className="font-semibold text-[#F4F3EE]">
                        {lang === 'bn' ? 'লোগো ফাইল আপলোড' : 'Upload Logo File'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUploadToSetting(e, 'customLogoUrl')}
                        className="block w-full text-xs text-[#B3B4AE] file:mr-3 file:py-2 file:px-4 file:border-0 file:bg-[#C1155B] file:text-[#F4F3EE] file:text-xs file:font-semibold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-[#F4F3EE]">
                        {lang === 'bn' ? 'অথবা লোগো লিংক' : 'Or Custom Logo URL'}
                      </span>
                      <input
                        type="url"
                        value={storeSettings.customLogoUrl}
                        onChange={(e) =>
                          onUpdateStoreSettings({
                            ...storeSettings,
                            logoMode: 'custom',
                            customLogoUrl: e.target.value,
                          })
                        }
                        placeholder="https://…"
                        className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* 2. Site Name, Language, Owner, Currency & Delivery */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs">
                <h3 className="font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                  {lang === 'bn'
                    ? 'ওয়েবসাইটের নাম, ভাষা, মুদ্রা ও ডেলিভারি চার্জ'
                    : 'Website Name, Language, Currency & Delivery'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ওয়েবসাইটের নাম' : 'Website Name'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.siteName}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, siteName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ট্যাগলাইন' : 'Website Tagline'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.siteTagline}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, siteTagline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'মালিকের নাম' : 'Owner Name'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.ownerName}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, ownerName: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ব্যবসার ঠিকানা' : 'Business Location'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.businessLocation}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          businessLocation: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'প্রধান ভাষা' : 'Default Language'}
                    </span>
                    <select
                      value={storeSettings.defaultLanguage}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          defaultLanguage: e.target.value as LanguageCode,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    >
                      <option value="bn">বাংলা (Primary)</option>
                      <option value="en">English (Secondary)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'কারেন্সি চিহ্ন' : 'Currency Symbol'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.currencySymbol}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, currencySymbol: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ডেলিভারি চার্জ' : 'Delivery Charge'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={storeSettings.deliveryCharge}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          deliveryCharge: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ফ্রি ডেলিভারি সীমা' : 'Free Shipping Min'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={storeSettings.freeShippingThreshold}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          freeShippingThreshold: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                </div>
              </div>

              {/* 3. Announcement Bar & Hero Editorial Control */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs">
                <h3 className="font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                  {lang === 'bn'
                    ? 'অ্যানাউন্সমেন্ট বার ও হোমপেজ হিরো সেকশন'
                    : 'Announcement Bar & Homepage Hero'}
                </h3>
                <label className="flex items-center gap-2 text-[#F4F3EE]">
                  <input
                    type="checkbox"
                    checked={storeSettings.announcementEnabled}
                    onChange={(e) =>
                      onUpdateStoreSettings({
                        ...storeSettings,
                        announcementEnabled: e.target.checked,
                      })
                    }
                    className="accent-[#C1155B]"
                  />
                  <span>{lang === 'bn' ? 'উপরের ঘোষণা বার দেখান' : 'Show Announcement Bar'}</span>
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold">
                    {lang === 'bn' ? 'ঘোষণা বারের লেখা' : 'Announcement Text'}
                  </span>
                  <input
                    type="text"
                    value={storeSettings.announcementText}
                    onChange={(e) =>
                      onUpdateStoreSettings({ ...storeSettings, announcementText: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F4F3EE]/10">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'হিরো কিকার (ছোট শিরোনাম)' : 'Hero Kicker'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.heroKicker}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, heroKicker: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'হিরো মূল শিরোনাম' : 'Hero Main Headline'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.heroHeadline}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, heroHeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">
                    {lang === 'bn' ? 'হিরো বিবরণ' : 'Hero Supporting Copy'}
                  </span>
                  <textarea
                    rows={2}
                    value={storeSettings.heroSubcopy}
                    onChange={(e) =>
                      onUpdateStoreSettings({ ...storeSettings, heroSubcopy: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'বাটন ১ লেখা' : 'Primary CTA Label'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.heroPrimaryCta}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, heroPrimaryCta: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'বাটন ২ লেখা' : 'Secondary CTA Label'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.heroSecondaryCta}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          heroSecondaryCta: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'হিরো ছবি আপলোড' : 'Upload Hero Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUploadToSetting(e, 'heroImageUrl')}
                      className="block w-full text-xs text-[#B3B4AE] file:mr-3 file:py-1.5 file:px-3 file:border-0 file:bg-[#C1155B] file:text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'হিরো ছবির লিংক' : 'Hero Image URL'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.heroImageUrl}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, heroImageUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>
              </div>

              {/* 4. Story / About / Footer / Contact / Maintenance */}
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs">
                <h3 className="font-semibold uppercase tracking-[0.08em] text-[#6BB0A1]">
                  {lang === 'bn'
                    ? 'ব্র্যান্ড স্টোরি, ফুটার, যোগাযোগ ও মেইনটেন্যান্স'
                    : 'Brand Story, Footer, Direct Contact & Maintenance'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'স্টোরি শিরোনাম' : 'Story Headline'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.storyHeadline}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, storyHeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'যোগাযোগ বাটনের লেখা' : 'Contact Label'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.contactLabel}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, contactLabel: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">
                    {lang === 'bn' ? 'ব্র্যান্ড স্টোরি বিবরণ' : 'Brand Story Body'}
                  </span>
                  <textarea
                    rows={2}
                    value={storeSettings.storyBody}
                    onChange={(e) =>
                      onUpdateStoreSettings({ ...storeSettings, storyBody: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ব্র্যান্ড স্টোরি / About ছবি আপলোড' : 'Upload Story / About Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUploadToSetting(e, 'storyImageUrl')}
                      className="block w-full text-xs text-[#B3B4AE] file:mr-3 file:py-1.5 file:px-3 file:border-0 file:bg-[#C1155B] file:text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'স্টোরি ছবির লিংক' : 'Story Image URL'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.storyImageUrl}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, storyImageUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'বিজনেস ইমেইল (ঐচ্ছিক)' : 'Business Email (Optional)'}
                    </span>
                    <input
                      type="email"
                      value={storeSettings.contactEmail}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, contactEmail: e.target.value })
                      }
                      placeholder="Hidden when blank"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'মোবাইল / হোয়াটসঅ্যাপ (ঐচ্ছিক)' : 'Direct Phone (Optional)'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.contactPhone}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, contactPhone: e.target.value })
                      }
                      placeholder="Hidden when blank"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'খোলা থাকার সময় (ঐচ্ছিক)' : 'Hours (Optional)'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.supportHours}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, supportHours: e.target.value })
                      }
                      placeholder="Hidden when blank"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ফুটার বায়ো' : 'Footer Bio'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.footerBio}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, footerBio: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'ডেলিভারি নোট (ফুটার)' : 'Footer Delivery Note'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.footerDeliveryNote}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          footerDeliveryNote: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">
                    {lang === 'bn' ? 'কপিরাইট লেখা' : 'Copyright Text'}
                  </span>
                  <input
                    type="text"
                    value={storeSettings.copyrightText}
                    onChange={(e) =>
                      onUpdateStoreSettings({ ...storeSettings, copyrightText: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                  />
                </label>

                <label className="flex items-center gap-2 text-[#F4F3EE] pt-2">
                  <input
                    type="checkbox"
                    checked={storeSettings.maintenanceMode}
                    onChange={(e) =>
                      onUpdateStoreSettings({
                        ...storeSettings,
                        maintenanceMode: e.target.checked,
                      })
                    }
                    className="accent-[#C1155B]"
                  />
                  <span>
                    {lang === 'bn'
                      ? 'মেইনটেন্যান্স মোড চালু করুন (কাস্টমারদের জন্য সাময়িক বন্ধ থাকবে)'
                      : 'Enable Maintenance Mode'}
                  </span>
                </label>

                {storeSettings.maintenanceMode && (
                  <label className="block space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'মেইনটেন্যান্স বার্তা' : 'Maintenance Message'}
                    </span>
                    <textarea
                      rows={2}
                      value={storeSettings.maintenanceMessage}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          maintenanceMessage: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSettingsSavedNotice(
                      lang === 'bn'
                        ? 'সব সেটিংস লাইভ ওয়েবসাইটে কার্যকর হয়েছে এবং সেভ রয়েছে।'
                        : 'All website settings saved and active immediately.'
                    )
                  }
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-6 py-2.5 font-semibold tracking-[0.04em] transition-colors"
                >
                  {lang === 'bn' ? 'সব পরিবর্তন সেভ করুন' : 'Save All Website Settings'}
                </button>
                {settingsSavedNotice && <p className="text-[#6BB0A1]">{settingsSavedNotice}</p>}
              </div>

              {/* 5. Social Media Links (Editable Live) */}
              <div className="bg-[#111115] border border-[#F4F3EE]/10 p-6 space-y-4 text-xs">
                <h3 className="font-semibold tracking-[0.08em] text-[#6BB0A1] flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[#C1155B]" />
                  <span>
                    {lang === 'bn'
                      ? 'সোশ্যাল মিডিয়া লিংক (Facebook, Instagram, TikTok)'
                      : 'Social Media Links (Facebook, Instagram, TikTok)'}
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">Facebook Page URL</span>
                    <input
                      type="url"
                      value={storeSettings.facebookUrl}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, facebookUrl: e.target.value })
                      }
                      placeholder="https://www.facebook.com/..."
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Instagram URL</span>
                    <input
                      type="url"
                      value={storeSettings.instagramUrl}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, instagramUrl: e.target.value })
                      }
                      placeholder="https://www.instagram.com/..."
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">TikTok URL</span>
                    <input
                      type="url"
                      value={storeSettings.tiktokUrl}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, tiktokUrl: e.target.value })
                      }
                      placeholder="https://www.tiktok.com/..."
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-[#F4F3EE]">
                  <input
                    type="checkbox"
                    checked={storeSettings.showSocialShowcase}
                    onChange={(e) =>
                      onUpdateStoreSettings({
                        ...storeSettings,
                        showSocialShowcase: e.target.checked,
                      })
                    }
                    className="accent-[#6BB0A1]"
                  />
                  <span>
                    {lang === 'bn'
                      ? 'হোম পেজে সোশ্যাল মিডিয়া হাইলাইট সেকশন দেখান'
                      : 'Show highlighted social media section on Home page'}
                  </span>
                </label>
              </div>

              {/* 6. About Page & Newsletter Full Copy */}
              <div className="bg-[#111115] border border-[#F4F3EE]/10 p-6 space-y-4 text-xs">
                <h3 className="font-semibold tracking-[0.08em] text-[#6BB0A1]">
                  {lang === 'bn'
                    ? 'About পেজ ও নিউজলেটার টেক্সট (এডিট করুন)'
                    : 'About Page & Newsletter Copy'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'স্টোরি কিকার (উপরের ছোট লেখা)' : 'Story Kicker'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.storyKicker}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, storyKicker: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'About পেজ শিরোনাম' : 'About Page Headline'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.aboutHeadline}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, aboutHeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'About অনুচ্ছেদ ১' : 'About Paragraph 1'}
                    </span>
                    <textarea
                      rows={2}
                      value={storeSettings.aboutBody1}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, aboutBody1: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'About অনুচ্ছেদ ২' : 'About Paragraph 2'}
                    </span>
                    <textarea
                      rows={2}
                      value={storeSettings.aboutBody2}
                      onChange={(e) =>
                        onUpdateStoreSettings({ ...storeSettings, aboutBody2: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F4F3EE]/10">
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'নিউজলেটার কিকার' : 'Newsletter Kicker'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.newsletterKicker}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          newsletterKicker: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'নিউজলেটার শিরোনাম' : 'Newsletter Headline'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.newsletterHeadline}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          newsletterHeadline: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">
                      {lang === 'bn' ? 'নিউজলেটার সাব-টেক্সট' : 'Newsletter Subcopy'}
                    </span>
                    <input
                      type="text"
                      value={storeSettings.newsletterSubcopy}
                      onChange={(e) =>
                        onUpdateStoreSettings({
                          ...storeSettings,
                          newsletterSubcopy: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#18181D] border border-[#F4F3EE]/14 text-[#F4F3EE]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* COUPONS */}
          {section === 'coupons' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#F4F3EE]">
                {lang === 'bn' ? 'ভাউচার ও ডিসকাউন্ট কুপন' : 'Coupons (WooCommerce WC_Coupon)'}
              </h2>
              <form
                onSubmit={handleCreateCoupon}
                className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">Coupon Code</span>
                    <input
                      type="text"
                      required
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. RAHISPECIAL10"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Discount (%)</span>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={newCouponPercent}
                      onChange={(e) => setNewCouponPercent(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Description</span>
                    <input
                      type="text"
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 font-semibold uppercase tracking-[0.08em]"
                >
                  {lang === 'bn' ? 'ভাউচার চালু করুন' : 'Issue Active Voucher'}
                </button>
                {couponNotice && <p className="text-[#6BB0A1]">{couponNotice}</p>}
              </form>

              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-2 text-xs">
                <h3 className="font-semibold uppercase tracking-[0.08em] text-[#B3B4AE]">
                  Active Store Vouchers ({coupons.length})
                </h3>
                {coupons.length === 0 ? (
                  <p className="text-[#B3B4AE]">No active vouchers configured.</p>
                ) : (
                  coupons.map((c) => (
                    <div
                      key={c.code}
                      className="py-2 border-t border-[#F4F3EE]/10 flex justify-between"
                    >
                      <span>
                        <strong className="font-mono text-[#6BB0A1]">{c.code}</strong> —{' '}
                        {c.description}
                      </span>
                      <span className="tabular-nums font-medium">{c.percentOff}% Off</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* CUSTOMER CARE */}
          {section === 'customer-care' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#F4F3EE]">
                {lang === 'bn' ? 'কাস্টমার মেসেজ ও সাপোর্ট' : 'Customer Care & Inquiries'}
              </h2>
              <div className="bg-[#111111] border border-[#F4F3EE]/12 divide-y divide-[#F4F3EE]/10">
                {supportMessages.length === 0 ? (
                  <p className="p-6 text-sm text-[#B3B4AE]">
                    {lang === 'bn'
                      ? 'কাস্টমারদের পাঠানো কোনো মেসেজ এখনো নেই।'
                      : 'No messages received yet.'}
                  </p>
                ) : (
                  supportMessages.map((msg) => (
                    <div key={msg.id} className="p-5 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm text-[#F4F3EE]">
                          #{msg.id} · {msg.subject}
                        </strong>
                        <span className="text-[#6BB0A1] font-semibold">{msg.status}</span>
                      </div>
                      <p className="text-[#B3B4AE]">
                        From: {msg.senderName} {msg.senderContact ? `(${msg.senderContact})` : ''} ·{' '}
                        {msg.source} · {msg.type} · {msg.createdAt}
                      </p>
                      {msg.message && <p className="text-[#F4F3EE]">{msg.message}</p>}
                      {msg.status !== 'Resolved by Rahi' && (
                        <button
                          type="button"
                          onClick={() => onUpdateSupportStatus(msg.id, 'Resolved by Rahi')}
                          className="border border-[#6BB0A1] text-[#6BB0A1] px-3 py-1 font-semibold uppercase tracking-[0.06em]"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* BIRTHDAY CLUB */}
          {section === 'birthday-club' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#6BB0A1]" />
                <h2 className="font-serif text-3xl text-[#F4F3EE]">
                  Birthday Club &amp; Occasion Calendar
                </h2>
              </div>
              <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 text-xs space-y-3">
                <p className="text-[#B3B4AE]">
                  Daily WP-Cron (<code className="text-[#F4F3EE]">sc_core_daily_occasions_cron</code>) scans{' '}
                  <code className="text-[#F4F3EE]">wp_sc_birthday_club</code> and issues single-use WooCommerce coupons.
                </p>
                {!birthdayProfile ? (
                  <p className="p-4 bg-[#18181B] border border-[#F4F3EE]/12 text-[#B3B4AE]">
                    No verified customer birthday registrations recorded yet.
                  </p>
                ) : (
                  <table className="w-full text-left border-collapse mt-3">
                    <thead>
                      <tr className="border-b border-[#F4F3EE]/12 text-[#B3B4AE] uppercase">
                        <th className="py-2">Member</th>
                        <th className="py-2">DOB (MM/DD)</th>
                        <th className="py-2">Protection</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-[#F4F3EE]/10 tabular-nums">
                        <td className="py-2.5 font-medium">{birthdayProfile.fullName}</td>
                        <td className="py-2.5">
                          {birthdayProfile.month} / {birthdayProfile.day}
                        </td>
                        <td className="py-2.5">1x Email-Restricted WC_Coupon</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* LOYALTY */}
          {section === 'loyalty' && (
            <div className="space-y-5">
              <h2 className="font-serif text-3xl text-[#F4F3EE]">
                Loyalty Rules &amp; Surprise Customer of the Month
              </h2>
              <form
                onSubmit={handleApproveCotm}
                className="bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4"
              >
                <p className="text-xs text-[#B3B4AE]">
                  {storeSettings.ownerName} approves verified Customer of the Month appreciation points manually.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold">Customer Name / WP User ID</span>
                    <input
                      type="text"
                      required
                      value={cotmRecipient}
                      onChange={(e) => setCotmRecipient(e.target.value)}
                      placeholder="Verified WooCommerce customer"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Appreciation Points</span>
                    <input
                      type="number"
                      min={50}
                      max={5000}
                      value={cotmPoints}
                      onChange={(e) => setCotmPoints(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] tabular-nums"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Owner Note</span>
                    <input
                      type="text"
                      value={cotmNote}
                      onChange={(e) => setCotmNote(e.target.value)}
                      placeholder="Optional note"
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
                >
                  Approve &amp; Log Appreciation
                </button>
                {cotmApprovedKey && (
                  <p className="text-xs text-[#6BB0A1] flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>
                      Approved by {storeSettings.ownerName} · Key{' '}
                      <code className="text-[#F4F3EE]">{cotmApprovedKey}</code>.
                    </span>
                  </p>
                )}
              </form>
            </div>
          )}

          {/* CAMPAIGNS & NOTIFICATIONS */}
          {(section === 'notifications' || section === 'campaigns') && (
            <div className="space-y-6">
              <div className="border-b border-[#F4F3EE]/12 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6BB0A1]">
                  Notification Composer &amp; Campaign Studio · {storeSettings.siteName}
                </p>
                <h2 className="font-serif text-3xl text-[#F4F3EE]">
                  {lang === 'bn' ? 'ক্যাম্পেইন ও নোটিফিকেশন' : 'Campaign Studio'}
                </h2>
              </div>

              <div className="bg-[#111111] border border-[#C1155B]/60 p-4 flex items-start gap-3 text-xs">
                <AlertTriangle className="w-4 h-4 text-[#C1155B] shrink-0 mt-0.5" />
                <p className="text-[#B3B4AE]">
                  Live Web Push requires HTTPS plus VAPID / FCM server keys in WordPress Settings.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveDraftCampaign}
                  className="lg:col-span-7 bg-[#111111] border border-[#F4F3EE]/12 p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-semibold">Campaign Type</span>
                      <select
                        value={campaignType}
                        onChange={(e) => setCampaignType(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                      >
                        <option>New Collection Announcement</option>
                        <option>Birthday Greetings</option>
                        <option>Special Offers Dispatch</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Target Audience</span>
                      <select
                        value={targetSegment}
                        onChange={(e) => setTargetSegment(e.target.value)}
                        className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                      >
                        <option>All Permitted Subscribers</option>
                        <option>VIP Members</option>
                        <option>Women&apos;s Collection</option>
                        <option>Men&apos;s Collection</option>
                      </select>
                    </label>
                  </div>

                  <label className="block text-xs space-y-1">
                    <span className="font-semibold">Notification Title</span>
                    <input
                      type="text"
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                    />
                  </label>

                  <label className="block text-xs space-y-1">
                    <span className="font-semibold">Message</span>
                    <textarea
                      rows={3}
                      value={notifBody}
                      onChange={(e) => setNotifBody(e.target.value)}
                      className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                    />
                  </label>

                  <button
                    type="submit"
                    className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
                  >
                    Save Campaign Draft
                  </button>
                </form>

                <div className="lg:col-span-5 bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold uppercase text-[#B3B4AE]">Preview</span>
                    <input
                      type="text"
                      value={previewName}
                      onChange={(e) => setPreviewName(e.target.value)}
                      placeholder="Test name…"
                      className="w-32 px-2 py-1 bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE]"
                    />
                  </div>
                  <div className="p-4 bg-[#18181B] border border-[#50867A]/35 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#6BB0A1]">
                      <Bell className="w-3.5 h-3.5" />
                      <span>
                        {storeSettings.siteName} · {campaignType}
                      </span>
                    </div>
                    <p className="font-semibold text-sm">{renderedTitle}</p>
                    <p className="text-[#B3B4AE]">{renderedBody}</p>
                  </div>
                  {savedCampaigns.map((c) => (
                    <div key={c.id} className="border-t border-[#F4F3EE]/10 pt-2">
                      <p className="font-medium">{c.title}</p>
                      <p className="text-[#B3B4AE]">{c.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DEVELOPER CENTER */}
          {section === 'developer-center' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#6BB0A1]" />
                <h2 className="font-serif text-3xl text-[#F4F3EE]">
                  WordPress Architecture &amp; Deliverables
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-2">
                  <h3 className="font-semibold uppercase tracking-[0.08em] text-[#B3B4AE]">
                    Platform Summary
                  </h3>
                  <p>
                    Brand: <strong>{storeSettings.siteName}</strong> ({storeSettings.ownerName})
                  </p>
                  <p>
                    Location: <strong>{storeSettings.businessLocation}</strong>
                  </p>
                  <p>
                    Theme: <strong>SAMIA&apos;S CLOSET v2.0.0</strong> ({themeManifest.themePhpCount}{' '}
                    PHP / {themeManifest.themeTotalCount} files)
                  </p>
                  <p>
                    Plugin: <strong>SAMIA&apos;S CLOSET Core v1.0.0</strong> (
                    {themeManifest.pluginPhpCount} PHP / {themeManifest.pluginTotalCount} files)
                  </p>
                </div>
                <div className="bg-[#111111] border border-[#F4F3EE]/12 p-5 space-y-2">
                  <h3 className="font-semibold uppercase tracking-[0.08em] text-[#B3B4AE]">
                    Security &amp; Analytics Architecture
                  </h3>
                  <p className="text-[#B3B4AE]">
                    Official Logo: <code className="text-[#6BB0A1]">{OFFICIAL_LOGO_SRC}</code>
                  </p>
                  <p className="text-[#B3B4AE]">
                    Product Clicks Table: <code className="text-[#F4F3EE]">wp_sc_product_clicks</code>
                  </p>
                  <p className="text-[#B3B4AE]">
                    Site Options: <code className="text-[#F4F3EE]">sc_core_site_settings</code>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
