import React, { useState, useEffect } from 'react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { useSeasonalTheme } from '../../context/SeasonalThemeContext';
import { resolveMediaUrl } from '../../services/firestoreMediaService';
import { OptimizedImage } from '../ui/OptimizedImage';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost } from '../../config/divisionSites';

interface BrandLogoProps {
  divisionLabel?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  className?: string;
  theme?: 'light' | 'dark';
  logoUrl?: string;
  showText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  divisionLabel,
  size = 'md',
  onClick,
  className = '',
  theme = 'light',
  logoUrl: propLogoUrl,
  showText = true,
}) => {
  const { siteSettings, companySettings } = useFirestoreDataContext();
  const { theme: seasonalTheme } = useSeasonalTheme();
  const [imgError, setImgError] = useState(false);
  const [fallbackLogoError, setFallbackLogoError] = useState(false);
  const [liveLogoUrl, setLiveLogoUrl] = useState<string>('');
  const [resolvedSeasonalLogo, setResolvedSeasonalLogo] = useState('');

  const isDark = theme === 'dark';

  useEffect(() => {
    let active = true;
    const logo = seasonalTheme.enabled && seasonalTheme.activeTheme === 'christmas'
      ? seasonalTheme.seasonalLogo
      : undefined;
    if (!logo) {
      setResolvedSeasonalLogo('');
      return () => { active = false; };
    }
    resolveMediaUrl(logo)
      .then((url) => {
        if (active) setResolvedSeasonalLogo(url);
      })
      .catch((error: unknown) => {
        console.error('[BrandLogo] Seasonal logo could not be resolved:', error);
        if (active) setResolvedSeasonalLogo('');
      });
    return () => { active = false; };
  }, [seasonalTheme.activeTheme, seasonalTheme.enabled, seasonalTheme.seasonalLogo]);

  // Listen to broadcast custom events for instant zero-refresh synchronization
  useEffect(() => {
    const handleUpdate = () => {
      try {
        const siteRaw = sessionStorage.getItem('mahdev_cached_site_settings');
        if (siteRaw) {
          const s = JSON.parse(siteRaw);
          if (isDark && s?.darkLogoUrl?.trim()) {
            setLiveLogoUrl(s.darkLogoUrl.trim());
            return;
          }
          if (s?.logoUrl?.trim()) {
            setLiveLogoUrl(s.logoUrl.trim());
            return;
          }
        }
        const compRaw = sessionStorage.getItem('mahdev_cached_company_settings');
        if (compRaw) {
          const c = JSON.parse(compRaw);
          if (isDark && c?.darkLogoUrl?.trim()) {
            setLiveLogoUrl(c.darkLogoUrl.trim());
            return;
          }
          if (c?.logoUrl?.trim()) {
            setLiveLogoUrl(c.logoUrl.trim());
            return;
          }
        }
      } catch {}
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('mahdev_site_settings_updated', handleUpdate);
      window.addEventListener('mahdev_company_settings_updated', handleUpdate);
      return () => {
        window.removeEventListener('mahdev_site_settings_updated', handleUpdate);
        window.removeEventListener('mahdev_company_settings_updated', handleUpdate);
      };
    }
  }, [isDark]);

  // Check sessionStorage for immediate zero-latency branding fallback
  const cachedLogo = React.useMemo(() => {
    if (typeof window === 'undefined') return '';
    try {
      const siteRaw = sessionStorage.getItem('mahdev_cached_site_settings');
      if (siteRaw) {
        const s = JSON.parse(siteRaw);
        if (isDark && s?.darkLogoUrl?.trim()) return s.darkLogoUrl.trim();
        if (s?.logoUrl?.trim()) return s.logoUrl.trim();
      }
      const compRaw = sessionStorage.getItem('mahdev_cached_company_settings');
      if (compRaw) {
        const c = JSON.parse(compRaw);
        if (isDark && c?.darkLogoUrl?.trim()) return c.darkLogoUrl.trim();
        if (c?.logoUrl?.trim()) return c.logoUrl.trim();
      }
    } catch {}
    return '';
  }, [isDark]);

  // Determine active uploaded logo URL from props, live event, React context, or cached snapshot
  // Default to official uploaded PNG: /logo.png
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const hostDivisionId = typeof window !== 'undefined' ? getDivisionSiteForHost(window.location.hostname) : undefined;
  const pathDivisionId = currentPath.match(/^\/(sws|u1|it|travels|mart)(?:\/|$)/)?.[1] as keyof typeof DIVISION_SITE_BRANDING | undefined;
  const divisionBrand = hostDivisionId || pathDivisionId
    ? DIVISION_SITE_BRANDING[(hostDivisionId || pathDivisionId)!]
    : undefined;
  const rawLogo =
    propLogoUrl ||
    divisionBrand?.logoPath ||
    (seasonalTheme.enabled &&
      seasonalTheme.activeTheme === 'christmas' &&
      (seasonalTheme.seasonalLogo?.startsWith('firestore://') ? resolvedSeasonalLogo : seasonalTheme.seasonalLogo)) ||
    liveLogoUrl ||
    (isDark && (siteSettings?.darkLogoUrl || companySettings?.darkLogoUrl)
      ? siteSettings?.darkLogoUrl || companySettings?.darkLogoUrl
      : siteSettings?.logoUrl || companySettings?.logoUrl) ||
    cachedLogo ||
    '/logo.png';

  const uploadedLogo = typeof rawLogo === 'string' ? rawLogo.trim() : '/logo.png';

  const brandName = divisionBrand?.name || companySettings?.name || siteSettings?.siteName || 'Mahdev';
  const legalNameSuffix = companySettings?.legalName?.includes('Pvt') ? 'Pvt Ltd' : 'Pvt Ltd';
  const brandInitial = brandName.trim().charAt(0).toUpperCase() || 'M';

  // Reset imgError whenever uploaded logo source changes
  useEffect(() => {
    setImgError(false);
    setFallbackLogoError(false);
  }, [uploadedLogo]);

  const displayLogo = imgError && uploadedLogo !== '/logo.png' ? '/logo.png' : uploadedLogo;
  const hasValidUploadedImage = Boolean(displayLogo && !(imgError && fallbackLogoError));

  const sizeStyles = {
    sm: {
      mark: 'w-10 h-10 sm:w-12 sm:h-12 text-sm',
      imgHeight: 'h-10 sm:h-12',
      title: 'text-base font-bold',
      subtitle: 'text-[10px]',
      tag: 'text-[9px] sm:text-[10px]',
    },
    md: {
      mark: 'w-13 h-13 sm:w-16 sm:h-16 text-base',
      imgHeight: 'h-14 sm:h-16 md:h-18',
      title: 'text-lg sm:text-xl font-bold',
      subtitle: 'text-xs',
      tag: 'text-[10px] sm:text-xs',
    },
    lg: {
      mark: 'w-16 h-16 sm:w-20 sm:h-20 text-lg',
      imgHeight: 'h-18 sm:h-22 md:h-24',
      title: 'text-xl sm:text-2xl font-bold',
      subtitle: 'text-xs sm:text-sm',
      tag: 'text-xs sm:text-sm',
    },
    xl: {
      mark: 'w-20 h-20 sm:w-26 sm:h-26 text-xl',
      imgHeight: 'h-24 sm:h-28 md:h-32',
      title: 'text-2xl sm:text-3xl font-bold',
      subtitle: 'text-sm',
      tag: 'text-sm font-semibold',
    },
  };

  const currentSize = sizeStyles[size];

  // Vector dynamic monogram emblem (used when no uploaded logo or as standalone symbol)
  const renderVectorEmblem = () => (
    <div
      className={`relative ${currentSize.mark} rounded-xl bg-gradient-to-br from-[#861F31] via-[#A8434F] to-[#DFC070] p-[1.5px] shadow-sm flex items-center justify-center shrink-0 select-none group-hover:shadow-md group-hover:shadow-blue-500/20 transition-all`}
    >
      <div
        className={`w-full h-full ${
          isDark ? 'bg-[#2A0810]' : 'bg-[#2A0810]'
        } rounded-[10px] flex items-center justify-center relative overflow-hidden`}
      >
        {/* Subtle geometric light reflection */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#861F31]/30 to-transparent" />
        <span className="relative z-10 font-black tracking-tight text-white font-serif">
          {brandInitial}
        </span>
      </div>
    </div>
  );

  return (
    <div
      data-no-translate
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none group shrink-0 ${className}`}
      role="banner"
    >
      {hasValidUploadedImage ? (
        // 1. Live Uploaded Logo from Admin Portal (Firestore) or default uploaded PNG
        <div className="flex items-center gap-2.5">
          <OptimizedImage
            src={displayLogo}
            alt={brandName}
            optimizedWidth={640}
            sizes="(max-width: 640px) 140px, 240px"
            loading="eager"
            decoding="async"
            className={`${currentSize.imgHeight} w-auto max-w-[340px] sm:max-w-[420px] object-contain transition-transform duration-200 group-hover:scale-[1.02] filter drop-shadow-xs`}
            
            onError={() => {
              if (imgError) setFallbackLogoError(true);
              else setImgError(true);
            }}
          />
          {divisionLabel && (
            <span
              className={`font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs shrink-0 ${
                isDark
                  ? 'bg-blue-900/80 text-blue-200 border border-blue-600/50'
                  : 'bg-blue-50 text-[#861F31] border border-blue-200'
              } ${currentSize.tag}`}
            >
              {divisionLabel}
            </span>
          )}
        </div>
      ) : showText ? (
        // 2. High-Craft Vector Monogram & Wordmark (Zero dependence on PNG)
        <div className="flex items-center gap-2.5 sm:gap-3">
          {renderVectorEmblem()}
          <div className="flex flex-col text-left justify-center">
            <div className="flex items-center gap-1.5 leading-none">
              <span
                className={`tracking-tight font-display ${currentSize.title} ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {brandName}
              </span>
              <span className="text-[#861F31] font-bold text-xs">.</span>
            </div>
            <span
              className={`font-medium tracking-wider uppercase ${currentSize.subtitle} ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              } mt-0.5`}
            >
              {legalNameSuffix}
            </span>
          </div>

          {divisionLabel && (
            <span
              className={`ml-1 font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-xs shrink-0 ${
                isDark
                  ? 'bg-blue-900/80 text-blue-200 border border-blue-600/50'
                  : 'bg-blue-50 text-[#861F31] border border-blue-200'
              } ${currentSize.tag}`}
            >
              {divisionLabel}
            </span>
          )}
        </div>
      ) : (
        // 3. Standalone Vector Mark
        <div className="relative flex items-center justify-center shrink-0">
          {renderVectorEmblem()}
          {divisionLabel && (
            <span
              className={`ml-2 font-bold tracking-wider uppercase px-2 py-0.5 rounded-full shrink-0 ${
                isDark
                  ? 'bg-blue-900/80 text-blue-200 border border-blue-600/50'
                  : 'bg-blue-50 text-[#861F31] border border-blue-200'
              } ${currentSize.tag}`}
            >
              {divisionLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
