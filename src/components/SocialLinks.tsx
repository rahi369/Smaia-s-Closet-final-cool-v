import { ArrowUpRight } from 'lucide-react';
import { LanguageCode } from '../types/storeTypes';

export interface SocialPlatform {
  id: 'facebook' | 'instagram' | 'tiktok';
  name: string;
  handle: string;
  url: string;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  ctaBn: string;
  ctaEn: string;
  accentBorderClass: string;
  iconBgClass: string;
}

export interface SocialUrlsOverride {
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
}

export const SOCIAL_LINKS: SocialPlatform[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    handle: "SAMIA'S CLOSET Page",
    url: 'https://www.facebook.com/share/1EJRLV9imd/',
    labelBn: 'ফেসবুক পেজ',
    labelEn: 'Facebook Page',
    descBn: 'নতুন কালেকশন, লাইভ আপডেট ও সরাসরি অর্ডারের জন্য আমাদের অফিশিয়াল পেজ।',
    descEn: 'Official page for new arrivals, live updates, and direct inquiries.',
    ctaBn: 'পেজ ভিজিট করুন',
    ctaEn: 'Visit Page',
    accentBorderClass: 'hover:border-[#6BB0A1]',
    iconBgClass: 'bg-[#1877F2]/15 text-[#7AB3FF] border-[#1877F2]/30',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@shop.with.samia',
    url: 'https://www.instagram.com/shop.with.samia?cnvx=MWVtem5jdzJoNnpyMw==',
    labelBn: 'ইনস্টাগ্রাম',
    labelEn: 'Instagram',
    descBn: 'প্রতিদিনের লুকবুক, স্টাইলিং ছবি ও এক্সক্লুসিভ কালেকশন রিলস দেখুন।',
    descEn: 'Daily lookbooks, styling photography, and curated collection reels.',
    ctaBn: 'ফলো করুন',
    ctaEn: 'Follow Us',
    accentBorderClass: 'hover:border-[#C1155B]',
    iconBgClass: 'bg-[#C1155B]/15 text-[#F472B6] border-[#C1155B]/35',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@shop.with.samia',
    url: 'https://www.tiktok.com/@shop.with.samia?_r=1&_t=ZS-9CYM8WnxsfK',
    labelBn: 'টিকটক',
    labelEn: 'TikTok',
    descBn: 'পোশাকের ক্লোজ-আপ ভিডিও, ফেব্রিক ডিটেইলস ও নতুন ড্রপের শর্ট ভিডিও।',
    descEn: 'Close-up garment videos, fabric details, and new drop previews.',
    ctaBn: 'ভিডিও দেখুন',
    ctaEn: 'Watch Now',
    accentBorderClass: 'hover:border-[#F4F3EE]/45',
    iconBgClass: 'bg-[#F4F3EE]/10 text-[#F4F3EE] border-[#F4F3EE]/25',
  },
];

function safeExternalUrl(raw: string | undefined, fallback: string): string {
  const candidate = (raw || '').trim();
  if (/^https?:\/\//i.test(candidate)) return candidate;
  return fallback;
}

function resolveSocialLinks(overrides?: SocialUrlsOverride): SocialPlatform[] {
  return SOCIAL_LINKS.map((item) => {
    if (item.id === 'facebook') {
      return { ...item, url: safeExternalUrl(overrides?.facebookUrl, item.url) };
    }
    if (item.id === 'instagram') {
      return { ...item, url: safeExternalUrl(overrides?.instagramUrl, item.url) };
    }
    return { ...item, url: safeExternalUrl(overrides?.tiktokUrl, item.url) };
  });
}

function SocialIcon({ id, className }: { id: SocialPlatform['id']; className?: string }) {
  if (id === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        <path d="M13.5 21v-8.1h2.72l.41-3.16H13.5V7.72c0-.92.25-1.54 1.57-1.54h1.68V3.36A22.7 22.7 0 0 0 14.3 3.2c-2.42 0-4.08 1.48-4.08 4.2v2.34H7.5v3.16h2.72V21h3.28Z" />
      </svg>
    );
  }
  if (id === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.5 3c.35 2.05 1.72 3.55 3.7 3.85v2.7a6.4 6.4 0 0 1-3.68-1.15v6.1a5.7 5.7 0 1 1-5.7-5.7c.31 0 .61.03.9.08v2.86a2.95 2.95 0 1 0 2.03 2.8V3h2.75Z" />
    </svg>
  );
}

interface SocialShowcaseProps {
  lang: LanguageCode;
  siteName: string;
  socialUrls?: SocialUrlsOverride;
}

export function SocialShowcase({ lang, siteName, socialUrls }: SocialShowcaseProps) {
  const links = resolveSocialLinks(socialUrls);
  return (
    <section className="bg-[#101014] border-y border-[#F4F3EE]/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#F4F3EE]/10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#C1155B]" aria-hidden="true" />
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#6BB0A1]">
                {lang === 'bn' ? 'অফিশিয়াল সোশ্যাল মিডিয়া' : 'Official Social Channels'}
              </p>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#F4F3EE]">
              {lang === 'bn'
                ? 'আমাদের সাথে যুক্ত থাকুন'
                : `Connect with ${siteName}`}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#B3B4AE] max-w-md leading-relaxed">
            {lang === 'bn'
              ? 'নতুন ড্রপ, রিলস, লাইভ আপডেট ও দ্রুত যোগাযোগের জন্য Facebook, Instagram এবং TikTok-এ আমাদের ফলো করুন।'
              : 'Follow our official Facebook, Instagram, and TikTok pages for new arrivals, lookbook reels, and instant updates.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {links.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex flex-col justify-between bg-[#141418] border border-[#F4F3EE]/12 ${item.accentBorderClass} p-6 sm:p-7 transition-all duration-300 sc-card-lift`}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 border flex items-center justify-center shrink-0 ${item.iconBgClass}`}
                  >
                    <SocialIcon id={item.id} className="w-5 h-5" />
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#B3B4AE] group-hover:text-[#F4F3EE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] text-[#6BB0A1]">
                    {lang === 'bn' ? item.labelBn : item.labelEn}
                  </p>
                  <h3 className="font-serif text-2xl text-[#F4F3EE] mt-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#F4F3EE]/75 mt-0.5 font-medium">
                    {item.handle}
                  </p>
                </div>

                <p className="text-xs text-[#B3B4AE] leading-relaxed">
                  {lang === 'bn' ? item.descBn : item.descEn}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F4F3EE]/10 flex items-center justify-between text-xs font-semibold tracking-[0.06em] text-[#F4F3EE] group-hover:text-[#6BB0A1] transition-colors">
                <span>{lang === 'bn' ? item.ctaBn : item.ctaEn}</span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

interface SocialIconRowProps {
  lang: LanguageCode;
  compact?: boolean;
  socialUrls?: SocialUrlsOverride;
}

export function SocialIconRow({ lang, compact = false, socialUrls }: SocialIconRowProps) {
  const links = resolveSocialLinks(socialUrls);
  return (
    <div className={`flex flex-wrap items-center ${compact ? 'gap-2' : 'gap-2.5'}`}>
      {links.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.name} (${item.handle})`}
          className={`inline-flex items-center gap-2 border border-[#F4F3EE]/16 bg-[#141418] ${item.accentBorderClass} text-[#F4F3EE] hover:text-[#6BB0A1] transition-colors ${
            compact ? 'px-2.5 py-2 text-[11px]' : 'px-3.5 py-2 text-xs'
          }`}
        >
          <span className="shrink-0">
            <SocialIcon id={item.id} className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </span>
          <span className="font-medium whitespace-nowrap">
            {lang === 'bn' ? item.labelBn : item.name}
          </span>
        </a>
      ))}
    </div>
  );
}
