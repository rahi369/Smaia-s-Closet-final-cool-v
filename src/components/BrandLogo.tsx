import { LogoMode } from '../types/storeTypes';

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/IMG_20261207_003333_266_de4c6f76.jpg';

interface BrandLogoProps {
  mode: LogoMode;
  customLogoUrl?: string;
  siteName?: string;
  showWordmarkBesideOfficial?: boolean;
  variant?: 'header' | 'drawer' | 'footer' | 'showcase';
}

export function BrandLogo({
  mode,
  customLogoUrl,
  siteName = "SAMIA'S CLOSET",
  showWordmarkBesideOfficial = true,
  variant = 'header',
}: BrandLogoProps) {
  const emblemBoxClass =
    variant === 'showcase'
      ? 'w-32 h-32 sm:w-40 sm:h-40'
      : variant === 'footer'
        ? 'w-20 h-20'
        : variant === 'drawer'
          ? 'w-12 h-12'
          : 'w-11 h-11 sm:w-12 sm:h-12';

  const customHeightClass =
    variant === 'showcase'
      ? 'h-24 sm:h-28 w-auto'
      : variant === 'footer'
        ? 'h-16 w-auto'
        : 'h-11 sm:h-12 w-auto';

  const safeSiteName = (siteName || "SAMIA'S CLOSET").trim() || "SAMIA'S CLOSET";
  const words = safeSiteName.split(/\s+/);
  const first = words[0] || "SAMIA'S";
  const rest = words.slice(1).join(' ');

  if (mode === 'custom' && customLogoUrl?.trim()) {
    return (
      <span className="inline-flex items-center gap-3 shrink-0">
        <img
          src={customLogoUrl}
          alt={`${siteName} brand logo`}
          referrerPolicy="no-referrer"
          className={`${customHeightClass} max-w-[200px] object-contain`}
        />
        <span className="sr-only">{siteName}</span>
      </span>
    );
  }

  if (mode === 'wordmark') {
    return (
      <span className="inline-flex items-baseline gap-2 whitespace-nowrap shrink-0">
        <span className="font-serif italic text-xl sm:text-2xl font-semibold text-[#C1155B]">
          {first}
        </span>
        {rest && (
          <span className="font-sans text-sm sm:text-base font-medium tracking-[0.22em] uppercase text-[#6BB0A1]">
            {rest}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span
        className={`${emblemBoxClass} overflow-hidden bg-[#111111] inline-flex items-center justify-center shrink-0`}
      >
        <img
          src={OFFICIAL_LOGO_SRC}
          alt={`${siteName} official brand logo`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-[1.28]"
          style={{ objectPosition: '50% 52%' }}
        />
      </span>
      {showWordmarkBesideOfficial && variant !== 'showcase' && (
        <span className="hidden sm:inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="font-serif italic text-xl font-semibold text-[#C1155B]">
            {first}
          </span>
          {rest && (
            <span className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#6BB0A1]">
              {rest}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
