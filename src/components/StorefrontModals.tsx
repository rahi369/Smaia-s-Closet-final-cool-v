import { useState } from 'react';
import { X, Plus, Minus, Trash2, Check, Search } from 'lucide-react';
import { CatalogItem } from '../data/storeCatalog';
import { CartEntry, LanguageCode, StoreCoupon } from '../types/storeTypes';
import { UI_COPY } from '../data/translations';

export type { CartEntry };

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  currencySymbol: string;
  deliveryCharge: number;
  freeShippingThreshold: number;
  lang: LanguageCode;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  coupons: StoreCoupon[];
  appliedCoupon: StoreCoupon | null;
  onApplyCoupon: (coupon: StoreCoupon | null) => void;
  onViewFullCart: () => void;
  onProceedCheckout: () => void;
  onExploreShop: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  currencySymbol,
  deliveryCharge,
  freeShippingThreshold,
  lang,
  onUpdateQty,
  onRemove,
  coupons,
  appliedCoupon,
  onApplyCoupon,
  onViewFullCart,
  onProceedCheckout,
  onExploreShop,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!open) return null;

  const t = UI_COPY[lang];
  const subtotal = items.reduce((sum, entry) => {
    const unit = entry.product.salePrice ?? entry.product.price;
    return sum + unit * entry.quantity;
  }, 0);

  const discount = appliedCoupon
    ? Math.round(subtotal * (appliedCoupon.percentOff / 100))
    : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingFee =
    freeShippingThreshold > 0 && afterDiscount >= freeShippingThreshold ? 0 : deliveryCharge;
  const total = afterDiscount + shippingFee;

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const match = coupons.find((c) => c.code.toUpperCase() === code);
    if (match) {
      onApplyCoupon(match);
      setCouponError('');
    } else {
      setCouponError(
        coupons.length === 0
          ? lang === 'bn'
            ? 'বর্তমানে কোনো অ্যাক্টিভ ভাউচার কোড চালু নেই।'
            : 'No active voucher codes are currently configured.'
          : lang === 'bn'
            ? 'ভাউচার কোডটি সঠিক নয়।'
            : 'Voucher code not recognized. Please verify the code.'
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.sections.cartTitle}
    >
      <div className="fixed inset-0 bg-black/70" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-md bg-[#111111] text-[#F4F3EE] h-full flex flex-col border-l border-[#F4F3EE]/12">
        <div className="px-6 py-5 bg-[#18181B] border-b border-[#F4F3EE]/12 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#F4F3EE]">{t.nav.cart}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="w-10 h-10 flex items-center justify-center text-[#F4F3EE] hover:bg-[#202024]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#B3B4AE]">{t.sections.emptyCart}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreShop();
                }}
                className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap transition-colors"
              >
                {t.actions.exploreShop}
              </button>
            </div>
          ) : (
            items.map((entry, idx) => {
              const unit = entry.product.salePrice ?? entry.product.price;
              const displayName =
                lang === 'bn' && entry.product.nameBn ? entry.product.nameBn : entry.product.name;
              return (
                <div
                  key={`${entry.product.id}-${entry.size}-${entry.color}`}
                  className="flex gap-4 pb-5 border-b border-[#F4F3EE]/10"
                >
                  <img
                    src={entry.product.image}
                    alt={entry.product.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-20 h-26 object-cover bg-[#18181B] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg leading-snug text-[#F4F3EE]">
                        {displayName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemove(idx)}
                        aria-label={`Remove ${entry.product.name}`}
                        className="text-[#B3B4AE] hover:text-[#C1155B] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#B3B4AE]">
                      {entry.color} · {entry.size}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[#F4F3EE]/15 bg-[#18181B]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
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
                          onClick={() => onUpdateQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#202024]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-medium tabular-nums text-[#F4F3EE]">
                        {currencySymbol}
                        {(unit * entry.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#F4F3EE]/12 bg-[#18181B] space-y-4">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={lang === 'bn' ? 'ভাউচার কোড লিখুন' : 'Enter voucher code'}
                className="flex-1 px-3 py-2 text-xs bg-[#111111] border border-[#F4F3EE]/15 text-[#F4F3EE] placeholder:text-[#B3B4AE]/60 focus:outline-none focus:border-[#6BB0A1]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] border border-[#F4F3EE]/25 text-[#F4F3EE] hover:border-[#6BB0A1] hover:text-[#6BB0A1] transition-colors whitespace-nowrap shrink-0"
              >
                {t.actions.apply}
              </button>
            </form>
            {couponError && <p className="text-xs text-[#B3B4AE]">{couponError}</p>}
            {appliedCoupon && (
              <div className="text-xs text-[#6BB0A1] flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {appliedCoupon.code} (−{currencySymbol}
                    {discount.toLocaleString()})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onApplyCoupon(null)}
                  className="text-[#B3B4AE] underline"
                >
                  {t.actions.remove}
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#B3B4AE]">
                <span>{t.checkout.deliveryFee}</span>
                <span>
                  {shippingFee === 0
                    ? t.checkout.free
                    : `${currencySymbol}${shippingFee.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between font-medium text-base pt-1 border-t border-[#F4F3EE]/10 tabular-nums text-[#F4F3EE]">
                <span>{t.checkout.total}</span>
                <span>
                  {currencySymbol}
                  {total.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onViewFullCart}
                className="border border-[#F4F3EE]/25 hover:border-[#6BB0A1] hover:text-[#6BB0A1] text-[#F4F3EE] py-3.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors whitespace-nowrap"
              >
                {t.nav.cart}
              </button>
              <button
                type="button"
                onClick={onProceedCheckout}
                className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] py-3.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors whitespace-nowrap"
              >
                {t.actions.proceedCheckout}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  products: CatalogItem[];
  currencySymbol: string;
  siteName: string;
  lang: LanguageCode;
  onSelectProduct: (item: CatalogItem) => void;
}

export function SearchOverlay({
  open,
  onClose,
  products,
  currencySymbol,
  siteName,
  lang,
  onSelectProduct,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matches =
    q.length >= 1
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.nameBn && p.nameBn.toLowerCase().includes(q)) ||
            p.categoryLabel.toLowerCase().includes(q) ||
            p.department.toLowerCase().includes(q)
        )
      : products.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Search Catalog"
    >
      <div className="fixed inset-0 bg-black/75" onClick={onClose} />
      <div className="relative z-10 bg-[#111111] text-[#F4F3EE] border-b border-[#F4F3EE]/12 py-8 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
              {lang === 'bn' ? `${siteName} · প্রোডাক্ট খুঁজুন` : `Search ${siteName}`}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="w-10 h-10 flex items-center justify-center hover:bg-[#18181B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#B3B4AE] absolute left-4" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'কুর্তি, থ্রি-পিস, পোলো, মার্বেল শার্ট, টি-শার্ট বা হুডি খুঁজুন…'
                  : 'Search kurti, three-piece, polo, marble shirt, raglan tee, hoodie…'
              }
              className="w-full pl-11 pr-4 py-3.5 bg-[#18181B] border border-[#F4F3EE]/15 text-sm text-[#F4F3EE] placeholder:text-[#B3B4AE]/60 focus:outline-none focus:border-[#C1155B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matches.length === 0 ? (
              <p className="text-sm text-[#B3B4AE] col-span-full">
                {lang === 'bn'
                  ? `“${query}” অনুযায়ী কোনো প্রোডাক্ট পাওয়া যায়নি।`
                  : `No catalog items matched “${query}”.`}
              </p>
            ) : (
              matches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(item);
                    onClose();
                  }}
                  className="flex items-center gap-3 p-2.5 bg-[#18181B] border border-[#F4F3EE]/12 hover:border-[#C1155B] text-left transition-colors"
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-14 h-18 object-cover bg-[#202024] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.06em] text-[#6BB0A1] truncate">
                      {item.department}
                    </p>
                    <p className="font-serif text-base text-[#F4F3EE] truncate">
                      {lang === 'bn' && item.nameBn ? item.nameBn : item.name}
                    </p>
                    <p className="text-xs font-medium tabular-nums text-[#F4F3EE]">
                      {currencySymbol}
                      {(item.salePrice ?? item.price).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
