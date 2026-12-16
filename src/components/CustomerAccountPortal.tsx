import { useState } from 'react';
import {
  ShieldCheck,
  Bell,
  Gift,
  Heart,
  Sparkles,
  Check,
  Lock,
} from 'lucide-react';
import { CatalogItem } from '../data/storeCatalog';
import {
  BirthdayProfile,
  LanguageCode,
  SessionOrder,
  StoreCoupon,
  StyleProfileState,
  SupportMessage,
} from '../types/storeTypes';

interface CustomerAccountPortalProps {
  products: CatalogItem[];
  currencySymbol: string;
  siteName: string;
  ownerName: string;
  businessLocation: string;
  contactLabel: string;
  lang: LanguageCode;
  wishlistIds: number[];
  onToggleWishlist: (id: number) => void;
  onOpenProduct: (item: CatalogItem) => void;
  styleProfile: StyleProfileState;
  onUpdateStyleProfile: (next: StyleProfileState) => void;
  orders: SessionOrder[];
  supportMessages: SupportMessage[];
  onCreateSupportMessage: (
    msg: Omit<SupportMessage, 'id' | 'status' | 'createdAt'>
  ) => void;
  coupons: StoreCoupon[];
  birthdayProfile: BirthdayProfile | null;
  onSaveBirthdayProfile: (profile: BirthdayProfile) => void;
  onNavigate: (path: string) => void;
}

type AccountTab =
  | 'dashboard'
  | 'orders'
  | 'track-order'
  | 'wishlist'
  | 'rewards'
  | 'birthday-club'
  | 'membership'
  | 'coupons'
  | 'referrals'
  | 'style-profile'
  | 'notifications'
  | 'support-requests'
  | 'privacy';

const ACCOUNT_SECTIONS: { id: AccountTab; labelBn: string; labelEn: string }[] = [
  { id: 'dashboard', labelBn: 'আমার ড্যাশবোর্ড', labelEn: 'My Dashboard' },
  { id: 'orders', labelBn: 'আমার অর্ডারসমূহ', labelEn: 'My Orders' },
  { id: 'track-order', labelBn: 'অর্ডার ট্র্যাকিং', labelEn: 'Track Order' },
  { id: 'wishlist', labelBn: 'পছন্দের তালিকা', labelEn: 'My Wishlist' },
  { id: 'rewards', labelBn: 'রিওয়ার্ডস ও পয়েন্ট', labelEn: 'My Rewards' },
  { id: 'birthday-club', labelBn: 'বার্থডে ক্লাব', labelEn: 'Birthday Club' },
  { id: 'membership', labelBn: 'মেম্বারশিপ', labelEn: 'My Membership' },
  { id: 'coupons', labelBn: 'আমার ভাউচার', labelEn: 'My Coupons' },
  { id: 'referrals', labelBn: 'রেফারেল', labelEn: 'My Referrals' },
  { id: 'style-profile', labelBn: 'স্টাইল প্রোফাইল', labelEn: 'My Style Profile' },
  { id: 'notifications', labelBn: 'নোটিফিকেশন', labelEn: 'My Notifications' },
  { id: 'support-requests', labelBn: 'সাপোর্ট ও রিটার্ন', labelEn: 'My Support Requests' },
  { id: 'privacy', labelBn: 'প্রাইভেসি ও অনুমতি', labelEn: 'Privacy & Preferences' },
];

export function CustomerAccountPortal({
  products,
  currencySymbol,
  siteName,
  ownerName,
  businessLocation,
  contactLabel,
  lang,
  wishlistIds,
  onToggleWishlist,
  onOpenProduct,
  styleProfile,
  onUpdateStyleProfile,
  orders,
  supportMessages,
  onCreateSupportMessage,
  coupons,
  birthdayProfile,
  onSaveBirthdayProfile,
  onNavigate,
}: CustomerAccountPortalProps) {
  const [tab, setTab] = useState<AccountTab>('dashboard');

  const [bdayName, setBdayName] = useState(birthdayProfile?.fullName ?? '');
  const [bdayMonth, setBdayMonth] = useState(birthdayProfile?.month ?? '');
  const [bdayDay, setBdayDay] = useState(birthdayProfile?.day ?? '');
  const [bdayYear, setBdayYear] = useState(birthdayProfile?.year ?? '');
  const [bdayPhone, setBdayPhone] = useState(birthdayProfile?.phone ?? '');
  const [bdayConsent, setBdayConsent] = useState(birthdayProfile?.consent ?? false);
  const [bdaySavedMsg, setBdaySavedMsg] = useState('');

  const [txNotif, setTxNotif] = useState(true);
  const [promoNotif, setPromoNotif] = useState(false);
  const browserPerm =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';

  const [ticketType, setTicketType] = useState('Inquiry');
  const [ticketName, setTicketName] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketNotice, setTicketNotice] = useState('');

  const [emailConsent, setEmailConsent] = useState(false);
  const [wishlistRestockAlert, setWishlistRestockAlert] = useState(true);

  const wishlistItems = products.filter((item) => wishlistIds.includes(item.id));
  const sessionPoints = orders.reduce((sum, o) => sum + Math.round(o.total), 0);
  const currentTier =
    sessionPoints >= 6000
      ? 'VIP'
      : sessionPoints >= 3000
        ? 'Platinum'
        : sessionPoints >= 1000
          ? 'Gold'
          : 'Silver';

  function handleSaveBirthday(e: React.FormEvent) {
    e.preventDefault();
    if (!bdayName.trim() || !bdayMonth || !bdayDay || !bdayYear || !bdayConsent) {
      setBdaySavedMsg('Please enter your details and confirm consent to join the Birthday Club.');
      return;
    }
    onSaveBirthdayProfile({
      fullName: bdayName.trim(),
      phone: bdayPhone.trim(),
      month: bdayMonth,
      day: bdayDay,
      year: bdayYear,
      consent: bdayConsent,
      locked: true,
    });
    setBdaySavedMsg(
      'Birthday profile saved for this session. Single-use voucher issuance activates on your registered date.'
    );
  }

  function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    onCreateSupportMessage({
      source: 'My Account',
      senderName: ticketName.trim() || birthdayProfile?.fullName || 'Account Client',
      senderContact: '',
      type: ticketType,
      subject: ticketSubject.trim(),
      message: ticketMsg.trim(),
    });
    setTicketSubject('');
    setTicketMsg('');
    setTicketNotice(
      lang === 'bn'
        ? `${siteName} কাস্টমার কেয়ারে (${ownerName}) আপনার বার্তা পাঠানো হয়েছে।`
        : `Submitted to ${siteName} Client Care (${ownerName}).`
    );
  }

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div className="border-b border-[#F4F3EE]/12 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1] mb-2">
            {siteName} · {businessLocation}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE]">
            {lang === 'bn' ? 'আমার অ্যাকাউন্ট' : 'My Account'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#B3B4AE]">
          <span>
            {lang === 'bn' ? 'মেম্বারশিপ:' : 'Membership Tier:'}{' '}
            <strong className="text-[#C1155B]">{currentTier}</strong>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="text-[#6BB0A1] font-semibold uppercase tracking-[0.08em] border-b border-[#6BB0A1] whitespace-nowrap"
          >
            {contactLabel}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <nav
          className="lg:col-span-3 bg-[#18181B] border border-[#F4F3EE]/12 divide-y divide-[#F4F3EE]/10"
          aria-label="Account Sections"
        >
          {ACCOUNT_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setTab(sec.id)}
              className={`w-full text-left px-4 py-3 text-xs font-medium tracking-[0.04em] transition-colors ${
                tab === sec.id
                  ? 'bg-[#C1155B] text-[#F4F3EE]'
                  : 'text-[#F4F3EE] hover:bg-[#202024] hover:text-[#6BB0A1]'
              }`}
            >
              {lang === 'bn' ? sec.labelBn : sec.labelEn}
            </button>
          ))}
        </nav>

        <div className="lg:col-span-9 bg-[#18181B] border border-[#F4F3EE]/12 p-6 sm:p-8 space-y-6">
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
                {birthdayProfile?.fullName
                  ? lang === 'bn'
                    ? `স্বাগতম, ${birthdayProfile.fullName}`
                    : `Welcome, ${birthdayProfile.fullName}`
                  : lang === 'bn'
                    ? `${siteName}-এ আপনাকে স্বাগতম`
                    : `Welcome to ${siteName} Client Space`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 bg-[#111111] border border-[#F4F3EE]/12 space-y-1">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#B3B4AE]">
                    Membership Tier
                  </span>
                  <p className="font-serif text-2xl text-[#C1155B]">{currentTier}</p>
                  <p className="text-xs text-[#B3B4AE] tabular-nums">
                    {sessionPoints.toLocaleString()} loyalty pts (WooCommerce Ledger)
                  </p>
                </div>
                <div className="p-5 bg-[#111111] border border-[#F4F3EE]/12 space-y-1">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#B3B4AE]">
                    Saved Wishlist
                  </span>
                  <p className="font-serif text-2xl text-[#F4F3EE] tabular-nums">
                    {wishlistItems.length}
                  </p>
                  <p className="text-xs text-[#B3B4AE]">Restock &amp; price-drop monitored</p>
                </div>
                <div className="p-5 bg-[#111111] border border-[#F4F3EE]/12 space-y-1">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#B3B4AE]">
                    Style Profile
                  </span>
                  <p className="font-serif text-2xl text-[#6BB0A1]">
                    {styleProfile.preferredDepartment}
                  </p>
                  <p className="text-xs text-[#B3B4AE]">
                    Size {styleProfile.preferredSize} · {styleProfile.favoriteColor}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#B3B4AE] leading-relaxed">
                All order histories, loyalty points, and personal coupons pull dynamically from live WooCommerce orders and <code className="text-[#F4F3EE]">wp_sc_loyalty_ledger</code> in WordPress production. For personal assistance, reach out via{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-[#6BB0A1] underline font-medium"
                >
                  Direct Contact with Rahi
                </button>
                .
              </p>
            </div>
          )}

          {(tab === 'orders' || tab === 'track-order') && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl text-[#F4F3EE]">
                {tab === 'orders'
                  ? lang === 'bn'
                    ? 'আমার অর্ডারসমূহ'
                    : 'My Orders'
                  : lang === 'bn'
                    ? 'অর্ডার ট্র্যাকিং'
                    : 'Track Order'}
              </h2>
              {orders.length === 0 ? (
                <div className="p-6 bg-[#111111] border border-[#F4F3EE]/12 space-y-3">
                  <p className="text-sm text-[#B3B4AE]">
                    {lang === 'bn'
                      ? 'এখনো কোনো অর্ডার সম্পন্ন হয়নি। অর্ডার দেওয়ার পর অ্যাডমিন প্যানেল থেকে আপডেট ও ট্র্যাকিং তথ্য এখানে দেখতে পাবেন।'
                      : 'No orders have been placed in this session yet. Once an order is completed, its live status and courier tracking timeline appear here.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/shop')}
                    className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
                  >
                    {lang === 'bn' ? 'কালেকশন দেখুন' : 'Explore Shop'}
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#F4F3EE]/12 text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE]">
                        <th className="py-3 pr-4">{lang === 'bn' ? 'অর্ডার নং' : 'Order'}</th>
                        <th className="py-3 pr-4">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                        <th className="py-3 pr-4">{lang === 'bn' ? 'অবস্থা (Admin)' : 'Status'}</th>
                        <th className="py-3">{lang === 'bn' ? 'মোট' : 'Total'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord.orderNumber} className="border-b border-[#F4F3EE]/10 tabular-nums">
                          <td className="py-3.5 pr-4 font-medium">{ord.orderNumber}</td>
                          <td className="py-3.5 pr-4 text-[#B3B4AE]">{ord.date}</td>
                          <td className="py-3.5 pr-4 text-[#6BB0A1]">{ord.status}</td>
                          <td className="py-3.5">
                            {currencySymbol}
                            {ord.total.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="p-4 bg-[#111111] border border-[#F4F3EE]/12 text-xs text-[#B3B4AE] space-y-1">
                <p className="font-semibold text-[#F4F3EE]">
                  Shipment Timeline (WooCommerce Order Notes)
                </p>
                <p>1. Order verified &amp; loyalty points queued upon completion</p>
                <p>2. Garment inspected, steamed, and packed by SAMIA&apos;S CLOSET</p>
                <p>3. Courier tracking number attaches via WooCommerce Order Notes</p>
              </div>
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#F4F3EE]">
                  My Wishlist &amp; Restock Alerts
                </h2>
                <label className="text-xs flex items-center gap-2 text-[#B3B4AE]">
                  <input
                    type="checkbox"
                    checked={wishlistRestockAlert}
                    onChange={(e) => setWishlistRestockAlert(e.target.checked)}
                    className="accent-[#C1155B]"
                  />
                  <span>Notify on restock or price drop</span>
                </label>
              </div>
              {wishlistItems.length === 0 ? (
                <div className="p-6 bg-[#111111] border border-[#F4F3EE]/12 space-y-3">
                  <p className="text-sm text-[#B3B4AE]">
                    No garments saved yet. Tap the heart icon on any piece in the shop to save it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/shop')}
                    className="border border-[#F4F3EE]/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] hover:border-[#6BB0A1] hover:text-[#6BB0A1]"
                  >
                    Browse Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {wishlistItems.map((item) => (
                    <div key={item.id} className="flex gap-4 p-3 bg-[#111111] border border-[#F4F3EE]/12">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-20 h-26 object-cover bg-[#202024]"
                      />
                      <div className="flex-1 space-y-1.5">
                        <p className="font-serif text-lg text-[#F4F3EE]">
                          {lang === 'bn' && item.nameBn ? item.nameBn : item.name}
                        </p>
                        <p className="text-xs text-[#B3B4AE] tabular-nums">
                          {currencySymbol}
                          {(item.salePrice ?? item.price).toLocaleString()} · {item.stockStatus}
                        </p>
                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => onOpenProduct(item)}
                            className="text-xs font-semibold uppercase tracking-[0.08em] border-b border-[#6BB0A1] text-[#6BB0A1]"
                          >
                            View Piece
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(item.id)}
                            className="text-xs text-[#B3B4AE] hover:text-[#F4F3EE] inline-flex items-center gap-1"
                          >
                            <Heart className="w-3.5 h-3.5 fill-[#C1155B] text-[#C1155B]" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'rewards' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#F4F3EE]">
                My Rewards &amp; Loyalty Ledger
              </h2>
              <p className="text-sm text-[#B3B4AE]">
                Points are earned strictly from completed WooCommerce orders (<code className="text-[#F4F3EE]">woocommerce_order_status_completed</code>), verified product reviews, and milestone appreciations, and are automatically reversed on refunds.
              </p>
              {orders.length === 0 ? (
                <p className="p-4 bg-[#111111] border border-[#F4F3EE]/12 text-xs text-[#B3B4AE]">
                  Current Balance: <strong className="text-[#F4F3EE]">0 pts</strong>. No ledger entries have been recorded in this session yet.
                </p>
              ) : (
                <div className="p-4 bg-[#111111] border border-[#F4F3EE]/12 text-xs space-y-2 tabular-nums">
                  {orders.map((ord) => (
                    <div key={ord.orderNumber} className="flex justify-between">
                      <span>Order {ord.orderNumber} Purchase Points</span>
                      <strong className="text-[#6BB0A1]">+{Math.round(ord.total)} pts</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'birthday-club' && (
            <form onSubmit={handleSaveBirthday} className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl text-[#F4F3EE]">
                    Birthday Club &amp; Anniversaries
                  </h2>
                  <p className="text-xs text-[#B3B4AE] mt-1">
                    Anti-abuse safeguard: One verified birthday profile per customer account. Date of birth locks after annual coupon issuance.
                  </p>
                </div>
                {birthdayProfile?.locked && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#6BB0A1]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Saved Profile</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-medium space-y-1">
                  <span>Full Name</span>
                  <input
                    type="text"
                    required
                    value={bdayName}
                    onChange={(e) => setBdayName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  />
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Phone Number</span>
                  <input
                    type="tel"
                    value={bdayPhone}
                    onChange={(e) => setBdayPhone(e.target.value)}
                    placeholder="Optional verified phone"
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="text-xs font-medium space-y-1">
                  <span>Month</span>
                  <input
                    type="number"
                    required
                    min={1}
                    max={12}
                    placeholder="MM"
                    value={bdayMonth}
                    onChange={(e) => setBdayMonth(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE] tabular-nums"
                  />
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Day</span>
                  <input
                    type="number"
                    required
                    min={1}
                    max={31}
                    placeholder="DD"
                    value={bdayDay}
                    onChange={(e) => setBdayDay(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE] tabular-nums"
                  />
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Year</span>
                  <input
                    type="number"
                    required
                    min={1920}
                    max={2013}
                    placeholder="YYYY"
                    value={bdayYear}
                    onChange={(e) => setBdayYear(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE] tabular-nums"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#B3B4AE]">
                <input
                  type="checkbox"
                  checked={bdayConsent}
                  onChange={(e) => setBdayConsent(e.target.checked)}
                  className="accent-[#C1155B]"
                />
                <span>
                  I consent to receive birthday greetings from SAMIA&apos;S CLOSET and a single-use annual birthday voucher.
                </span>
              </label>

              <button
                type="submit"
                className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em]"
              >
                Save Birthday Profile
              </button>
              {bdaySavedMsg && (
                <p className="text-xs text-[#6BB0A1] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>{bdaySavedMsg}</span>
                </p>
              )}
            </form>
          )}

          {tab === 'membership' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#F4F3EE]">
                My Membership Progression
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {[
                  { tier: 'Silver', pts: '0+ pts', perks: 'Birthday Club & Style Profile' },
                  { tier: 'Gold', pts: '1,000+ pts', perks: 'Early Seasonal Preview' },
                  { tier: 'Platinum', pts: '3,000+ pts', perks: 'Complimentary Alterations' },
                  { tier: 'VIP', pts: '6,000+ pts', perks: 'Private Styling Consultation' },
                ].map((t) => (
                  <div
                    key={t.tier}
                    className={`p-4 border ${
                      t.tier === currentTier
                        ? 'border-[#C1155B] bg-[#C1155B] text-[#F4F3EE]'
                        : 'border-[#F4F3EE]/12 bg-[#111111] text-[#F4F3EE]'
                    }`}
                  >
                    <p className="font-serif text-xl">{t.tier}</p>
                    <p className="tabular-nums opacity-85 mt-1">{t.pts}</p>
                    <p className="mt-2 opacity-90">{t.perks}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'coupons' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#F4F3EE]">My Personal Coupons</h2>
              <p className="text-sm text-[#B3B4AE]">
                All birthday and redeemed loyalty vouchers are issued as native WooCommerce <code className="text-[#F4F3EE]">WC_Coupon</code> objects restricted to your verified account email and limited to 1 redemption.
              </p>
              {coupons.length === 0 ? (
                <div className="p-4 bg-[#111111] border border-[#F4F3EE]/12 text-xs text-[#B3B4AE]">
                  No personal coupons are active on your account right now. Coupons issued via Birthday Club or Owner Control Center appear here automatically.
                </div>
              ) : (
                <div className="space-y-3">
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="p-4 bg-[#111111] border border-[#F4F3EE]/12 flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-mono font-semibold text-[#6BB0A1]">{c.code}</p>
                        <p className="text-xs text-[#B3B4AE]">
                          {c.description} · {c.percentOff}% Off
                        </p>
                      </div>
                      <Gift className="w-5 h-5 text-[#C1155B]" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'referrals' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#F4F3EE]">My Referrals</h2>
              <p className="text-sm text-[#B3B4AE]">
                In live WordPress, signed-in members receive a unique referral code generated from their WooCommerce user ID. Rewards credit automatically once a referred order reaches <code className="text-[#F4F3EE]">completed</code> status.
              </p>
            </div>
          )}

          {tab === 'style-profile' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C1155B]" />
                <h2 className="font-serif text-2xl text-[#F4F3EE]">My Style Profile</h2>
              </div>
              <p className="text-xs text-[#B3B4AE]">
                When consented, updates your personalized &ldquo;Selected for You&rdquo; curation on the homepage.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-medium space-y-1">
                  <span>Preferred Department</span>
                  <select
                    value={styleProfile.preferredDepartment}
                    onChange={(e) =>
                      onUpdateStyleProfile({
                        ...styleProfile,
                        preferredDepartment: e.target
                          .value as StyleProfileState['preferredDepartment'],
                      })
                    }
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  >
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Both">Both Women &amp; Men</option>
                  </select>
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Preferred Size</span>
                  <select
                    value={styleProfile.preferredSize}
                    onChange={(e) =>
                      onUpdateStyleProfile({ ...styleProfile, preferredSize: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  >
                    {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Favorite Palette</span>
                  <input
                    type="text"
                    value={styleProfile.favoriteColor}
                    onChange={(e) =>
                      onUpdateStyleProfile({ ...styleProfile, favoriteColor: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  />
                </label>
                <label className="text-xs font-medium space-y-1">
                  <span>Budget Range</span>
                  <input
                    type="text"
                    value={styleProfile.budgetRange}
                    onChange={(e) =>
                      onUpdateStyleProfile({ ...styleProfile, budgetRange: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-[#111111] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE]"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#B3B4AE]">
                <input
                  type="checkbox"
                  checked={styleProfile.consentPersonalization}
                  onChange={(e) =>
                    onUpdateStyleProfile({
                      ...styleProfile,
                      consentPersonalization: e.target.checked,
                    })
                  }
                  className="accent-[#C1155B]"
                />
                <span>Use my Style Profile to curate personalized recommendations</span>
              </label>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#6BB0A1]" />
                <h2 className="font-serif text-2xl text-[#F4F3EE]">
                  My Notifications &amp; Push Preferences
                </h2>
              </div>
              <p className="text-xs text-[#B3B4AE]">
                Current Browser Notification Permission:{' '}
                <strong className="text-[#F4F3EE]">{browserPerm}</strong>. In WordPress production, opting in registers a real Service Worker (<code className="text-[#F4F3EE]">/wp-json/samias-closet/v1/sw.js</code>) using owner-configured VAPID/FCM keys.
              </p>
              <div className="space-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={txNotif}
                    onChange={(e) => setTxNotif(e.target.checked)}
                    className="accent-[#C1155B]"
                  />
                  <span>Transactional Alerts (Order updates &amp; Wishlist restocks)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={promoNotif}
                    onChange={(e) => setPromoNotif(e.target.checked)}
                    className="accent-[#C1155B]"
                  />
                  <span>
                    SAMIA&apos;S CLOSET Updates (New collections, Birthday greetings, Special Offers)
                  </span>
                </label>
              </div>
            </div>
          )}

          {tab === 'support-requests' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl text-[#F4F3EE]">
                  Smart Customer Care &amp; Returns
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6BB0A1] border-b border-[#6BB0A1]"
                >
                  Direct Contact with Rahi
                </button>
              </div>
              <form
                onSubmit={handleSubmitTicket}
                className="space-y-3 p-4 bg-[#111111] border border-[#F4F3EE]/12"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value)}
                    className="px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-xs text-[#F4F3EE]"
                  >
                    <option value="Inquiry">Client Care Inquiry</option>
                    <option value="Return">Return Request</option>
                    <option value="Size Exchange">Size Exchange</option>
                    <option value="Feedback">Delivery Satisfaction Feedback</option>
                  </select>
                  <input
                    type="text"
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="Your name"
                    className="px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-xs text-[#F4F3EE]"
                  />
                  <input
                    type="text"
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Subject of your request"
                    className="px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-xs text-[#F4F3EE]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  placeholder="Describe your inquiry, exchange, or sizing question…"
                  className="w-full px-3 py-2 bg-[#18181B] border border-[#F4F3EE]/15 text-xs text-[#F4F3EE]"
                />
                <button
                  type="submit"
                  className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
                >
                  Submit to Client Care
                </button>
                {ticketNotice && (
                  <p className="text-xs text-[#6BB0A1]">{ticketNotice}</p>
                )}
              </form>

              <div className="divide-y divide-[#F4F3EE]/10 border-t border-[#F4F3EE]/10">
                {supportMessages.length === 0 ? (
                  <p className="py-4 text-xs text-[#B3B4AE]">
                    No customer care requests submitted yet.
                  </p>
                ) : (
                  supportMessages.map((t) => (
                    <div
                      key={t.id}
                      className="py-3 flex flex-wrap justify-between gap-2 text-xs"
                    >
                      <div>
                        <strong className="text-[#F4F3EE]">
                          #{t.id} · {t.subject}
                        </strong>
                        <p className="text-[#B3B4AE]">
                          {t.type} · {t.senderName} ({t.source})
                        </p>
                      </div>
                      <span className="text-[#6BB0A1] font-medium">{t.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6BB0A1]" />
                <h2 className="font-serif text-2xl text-[#F4F3EE]">
                  Account Privacy &amp; Consent
                </h2>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={emailConsent}
                  onChange={(e) => setEmailConsent(e.target.checked)}
                  className="accent-[#C1155B]"
                />
                <span>Seasonal lookbook &amp; SAMIA&apos;S CLOSET email consent</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={styleProfile.consentPersonalization}
                  onChange={(e) =>
                    onUpdateStyleProfile({
                      ...styleProfile,
                      consentPersonalization: e.target.checked,
                    })
                  }
                  className="accent-[#C1155B]"
                />
                <span>Personalized storefront recommendation consent</span>
              </label>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
