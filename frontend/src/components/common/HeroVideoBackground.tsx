import React, { useEffect, useRef, useState, useCallback } from 'react';
import { resolveMediaUrl } from '../../services/firestoreMediaService';
import { getYouTubeEmbedUrl, extractYouTubeId } from '../../utils/youtube';
import { HeroVideoControls } from './HeroVideoControls';
import { OptimizedImage } from '../ui/OptimizedImage';

interface HeroVideoBackgroundProps {
  videoUrl?: string;
  imageUrl?: string;
  posterImageUrl?: string;
  title?: string;
  overlayGradient?: 'default' | 'electric' | 'subtle' | 'minimal' | 'none';
  className?: string;
  onVideoReady?: () => void;
  onVideoEnded?: () => void;
  enableAutomaticAudio?: boolean;
  disableOnMobile?: boolean;
  loop?: boolean;
}

// Global safety guard ensuring onVideoReady identifier is never undefined across browser contexts or iframe messages
declare global {
  interface Window {
    onVideoReady?: () => void;
  }
}

if (typeof window !== 'undefined') {
  (window as any).onVideoReady = (window as any).onVideoReady || (() => {});
}

/**
 * Extracts clean Vimeo video ID from various Vimeo URLs
 */
function extractVimeoId(url: string): string | null {
  if (!url) return null;
  const regExp = /(?:vimeo\.com\/(?:video\/|channels\/(?:\w+\/)?|groups\/[^\/]*\/videos\/|album\/(?:\d+\/)?video\/|))(\d+)/;
  const match = url.match(regExp);
  return match && match[1] ? match[1] : null;
}

const DEFAULT_CORPORATE_VIDEO = '/assets/hero_main.mp4?v=3';

export const HeroVideoBackground: React.FC<HeroVideoBackgroundProps> = ({
  videoUrl,
  imageUrl,
  posterImageUrl,
  title = 'Mahdev Enterprise Showcase',
  overlayGradient = 'default',
  className = '',
  onVideoReady,
  onVideoEnded,
  enableAutomaticAudio = false,
  disableOnMobile = true,
  loop = true,
}) => {
  const [videoFailed, setVideoFailed] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  // The caller decides when the corporate movie is an appropriate fallback.  In
  // particular, a division's Firestore video must always win when one exists.
  const [currentVideoCandidate, setCurrentVideoCandidate] = useState<string>(videoUrl?.trim() || '');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const backgroundRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(preference.matches);
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);
  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => setIsMobileViewport(viewport.matches);
    updateViewport();
    viewport.addEventListener('change', updateViewport);
    return () => viewport.removeEventListener('change', updateViewport);
  }, []);

  // Synchronize incoming videoUrl changes
  useEffect(() => {
    const raw = videoUrl?.trim() || '';
    setCurrentVideoCandidate(raw);
    setVideoFailed(false);
    setIsVideoReady(false);
  }, [videoUrl]);

  const handleVideoReady = useCallback(() => {
    setIsVideoReady(true);
    if (typeof onVideoReady === 'function') {
      try {
        onVideoReady();
      } catch (err) {
        console.debug('[HeroVideoBackground] onVideoReady callback error:', err);
      }
    }
  }, [onVideoReady]);

  const trimmedVideo = currentVideoCandidate.trim();
  // 'subtle' is the brand-neutral scrim for divisions whose palette is not maroon (U1).
  const neutral = overlayGradient === 'subtle';
  const minimalOverlay = overlayGradient === 'minimal';
  const noOverlay = overlayGradient === 'none';

  useEffect(() => {
    let isMounted = true;
    if (!trimmedVideo) {
      setResolvedSrc('');
      return;
    }
    if (trimmedVideo.startsWith('firestore://')) {
      resolveMediaUrl(trimmedVideo)
        .then((url) => {
          if (isMounted && url) {
            setResolvedSrc(url);
          }
        })
        .catch((err) => {
          console.warn('[HeroVideoBackground] database blob resolution notice:', err);
          if (isMounted) setVideoFailed(true);
        });
    } else {
      setResolvedSrc(trimmedVideo);
    }
    return () => {
      isMounted = false;
    };
  }, [trimmedVideo]);

  const isYouTube = trimmedVideo.includes('youtube.com') || trimmedVideo.includes('youtu.be');
  const ytVideoId = isYouTube ? extractYouTubeId(trimmedVideo) : null;

  const isVimeo = trimmedVideo.includes('vimeo.com');
  const vimeoId = isVimeo ? extractVimeoId(trimmedVideo) : null;

  const isEmbedVideo = Boolean((isYouTube && ytVideoId) || (isVimeo && vimeoId));
  const isHtmlVideo = Boolean(
    (trimmedVideo || resolvedSrc) &&
      !isEmbedVideo &&
      (trimmedVideo.startsWith('firestore://') ||
        trimmedVideo.includes('.mp4') ||
        trimmedVideo.includes('.webm') ||
        trimmedVideo.includes('.ogg') ||
        trimmedVideo.includes('.mov') ||
        trimmedVideo.includes('.m4v') ||
        trimmedVideo.startsWith('data:video') ||
        trimmedVideo.startsWith('blob:') ||
        trimmedVideo.startsWith('/uploads/') ||
        trimmedVideo.includes('firebasestorage.googleapis.com') ||
        trimmedVideo.includes('cloudinary.com') ||
        trimmedVideo.includes('/videos/') ||
        trimmedVideo.startsWith('http') ||
        resolvedSrc.startsWith('blob:'))
  );

  // Data saver: keep the poster and skip the video download.
  const saveData = typeof navigator !== 'undefined' && Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const hasVideo = Boolean(
    !prefersReducedMotion &&
      (!disableOnMobile || !isMobileViewport) &&
      !saveData &&
      !videoFailed &&
      (trimmedVideo || resolvedSrc) &&
      (isEmbedVideo || isHtmlVideo)
  );

  const handleVideoError = useCallback(() => {
    console.warn('[HeroVideoBackground] Video stream unavailable');
    setVideoFailed(true);
  }, [trimmedVideo]);

  // Force HTML5 video autoplay reliably across all browser policies
  useEffect(() => {
    if (!hasVideo || isEmbedVideo || enableAutomaticAudio) return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.playsInline = true;

    videoEl.play().then(
      () => handleVideoReady(),
      (error: unknown) => {
        console.debug('Autoplay deferred until playback is allowed:', error);
      }
    );
  }, [hasVideo, isEmbedVideo, resolvedSrc, handleVideoReady, enableAutomaticAudio]);

  // YouTube embed URL with required parameters for autoplay & loop
  const youTubeEmbedSrc = getYouTubeEmbedUrl(trimmedVideo, {
    autoplay: true,
    mute: true,
    loop: true,
    controls: false,
    rel: false,
  });

  // Vimeo embed URL with required parameters for background autoplay & loop
  const vimeoEmbedSrc = vimeoId
    ? `https://player.vimeo.com/video/${vimeoId}?background=1&autoplay=1&loop=1&byline=0&title=0&muted=1`
    : null;

  const effectiveVideoSrc = resolvedSrc || (!trimmedVideo.startsWith('firestore://') ? trimmedVideo : '');
  const fallbackImage = imageUrl?.trim() || posterImageUrl?.trim() || '';

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasVideo || isEmbedVideo) return;
    video.preload = 'metadata';
    video.setAttribute('fetchpriority', 'low');
  }, [effectiveVideoSrc, hasVideo, isEmbedVideo]);

  return (
    <div ref={backgroundRef} className={`absolute inset-0 z-0 overflow-hidden select-none pointer-events-none ${neutral ? 'bg-black' : noOverlay ? 'bg-transparent' : 'bg-[#2A0810]'} ${className}`}>
      {/* A poster is present from first paint, so a slow or unavailable video
          never exposes a black box, loader, or recovery panel on the landing page. */}
      {fallbackImage && (
        <OptimizedImage
          src={fallbackImage}
          alt={title}
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover brightness-[1.08] contrast-[1.12] saturate-[1.08]"
        />
      )}

      {/* Video Layer (HTML5, YouTube or Vimeo) */}
      {hasVideo && youTubeEmbedSrc ? (
        <iframe
          src={youTubeEmbedSrc}
          title={title}
          onLoad={() => {
            setTimeout(() => {
              handleVideoReady();
            }, 300);
          }}
          className={`absolute inset-0 w-full h-full object-cover scale-135 border-0 z-1 transition-opacity duration-300 ease-out ${
            isVideoReady ? 'opacity-100' : 'opacity-0'
          } brightness-[1.08] contrast-[1.12] saturate-[1.08]`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        />
      ) : hasVideo && vimeoEmbedSrc ? (
        <iframe
          src={vimeoEmbedSrc}
          title={title}
          onLoad={() => {
            setTimeout(() => {
              handleVideoReady();
            }, 300);
          }}
          className={`absolute inset-0 w-full h-full object-cover scale-135 border-0 z-1 transition-opacity duration-300 ease-out brightness-[1.08] contrast-[1.12] saturate-[1.08] ${
            isVideoReady ? 'opacity-100' : 'opacity-0'
          }`}
          allow="autoplay; fullscreen; picture-in-picture"
        />
      ) : hasVideo && effectiveVideoSrc ? (
        <video
          ref={videoRef}
          src={effectiveVideoSrc}
          // Muted autoplay is allowed on every browser, including iOS; when
          // enableAutomaticAudio is on, HeroVideoControls adds sound afterwards.
          autoPlay
          poster={fallbackImage || undefined}
          loop={loop}
          muted
          playsInline
          // Background loop: stops Safari offering "Video Viewer" / AirPlay for it.
          disablePictureInPicture
          disableRemotePlayback
          preload="metadata"
          onCanPlay={handleVideoReady}
          onCanPlayThrough={() => {
            handleVideoReady();
          }}
          onPlaying={() => {
            handleVideoReady();
          }}
          onEnded={onVideoEnded}
          onLoadedData={handleVideoReady}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0) {
              handleVideoReady();
            }
          }}
          onError={(e) => {
            const err = e.currentTarget.error;
            console.warn('[HeroVideoBackground] Video playback note:', err?.message || err);
            handleVideoError();
          }}
          className={`absolute inset-0 w-full h-full object-cover z-1 transition-opacity duration-300 ease-out brightness-[1.08] contrast-[1.12] saturate-[1.08] ${
            // With a poster the element is shown straight away (poster first,
            // then the video), so the hero is never blank while loading.
            isVideoReady || posterImageUrl?.trim() ? 'opacity-100' : 'opacity-0'
          }`}
          title={title}
        />
      ) : null}

      {/* 4. Electric Blue & High Contrast Shading Overlay (Always on top of media, under content) */}
      {neutral ? (
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent pointer-events-none z-10" />
      ) : minimalOverlay ? (
        <div className="absolute inset-0 bg-gradient-to-r from-[#2A0810]/18 via-[#2A0810]/8 to-transparent pointer-events-none z-10" />
      ) : noOverlay ? null : (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-[#2A0810]/40 via-[#2A0810]/30 sm:via-[#2A0810]/24 md:via-[#2A0810]/12 to-transparent pointer-events-none z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2A0810] via-transparent to-[#861F31]/10 pointer-events-none z-10" />
        </>
      )}
      {/* Only once the <video> element exists, and re-initialised when its source changes. */}
      {enableAutomaticAudio && hasVideo && effectiveVideoSrc && !isEmbedVideo && (
        <HeroVideoControls
          heroRef={backgroundRef}
          videoRef={videoRef}
          videoSrc={effectiveVideoSrc}
        />
      )}
    </div>
  );
};
