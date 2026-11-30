import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HeroVideoBackground } from '../common/HeroVideoBackground';
import { ScrollParallax } from '../motion/ParallelScroll';
import { AnimatedHeroTitle } from '../common/AnimatedHeroTitle';
import { SWS_PRIMARY_HEADING } from '../../data/swsLocalSeo';

const HERO_TITLE_GRADIENT = ['#FFFDF8', '#E7C77A', '#C6A15B'];
const HERO_TITLE_GRADIENT_REVERSED = [...HERO_TITLE_GRADIENT].reverse();

interface SWSHeroSectionProps {
  onOpenBooking?: () => void;
  onBookNow?: () => void;
  onRequestQuote?: () => void;
  onExploreServices?: () => void;
  onExploreRentals?: () => void;
}

export const SWSHeroSection: React.FC<SWSHeroSectionProps> = ({
  onOpenBooking,
  onBookNow,
  onExploreServices,
  onExploreRentals,
}) => {
  const heroRef = React.useRef<HTMLElement | null>(null);

  return (
    <section ref={heroRef} className="division-video-hero relative flex min-h-[680px] w-full items-center overflow-hidden bg-[#35101F] text-white sm:min-h-[740px] lg:min-h-[clamp(640px,72svh,820px)]">
      {/* Reliable Full-Width Video Background with guaranteed autoplay */}
      <ScrollParallax targetRef={heroRef} distance={24} className="division-video-hero__media absolute -inset-y-10 right-[-2%] w-[72%] overflow-hidden">
        <HeroVideoBackground
          videoUrl="/assets/hero_main.mp4?v=3"
          posterImageUrl="/assets/hero_main_poster.webp"
          title="SWS Luxury Event Decor & Rentals"
          enableAutomaticAudio
        />
      </ScrollParallax>

      {/* ================= HERO CONTENT OVER VIDEO ON LEFT SIDE ================= */}
      <div className="relative max-w-7xl mx-auto px-[var(--page-gutter)] py-20 sm:py-24 lg:py-28 z-20 w-full">
        <div className="max-w-3xl space-y-6">
          
          {/* Page heading for search engines: the business and service keywords. */}
          {/* Visually hidden (still read by search engines and screen readers). */}
          <h1 className="sr-only">
            {SWS_PRIMARY_HEADING}
          </h1>

          {/* High-Impact Headline (tagline, visually unchanged) */}
          <motion.p
            aria-label="We Create Moments. You Make Memories."
            initial={{ opacity: 0.85, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-editorial text-4xl font-medium leading-[1.04] tracking-[-0.035em] text-white drop-shadow-md sm:text-5xl lg:text-6xl xl:text-7xl"
          >
            <span className="block"><AnimatedHeroTitle text="We Create Moments." gradient={HERO_TITLE_GRADIENT} /></span>
            <span className="block"><AnimatedHeroTitle text="You Make Memories." delay={0.2} gradient={HERO_TITLE_GRADIENT_REVERSED} /></span>
          </motion.p>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25 }}
            onClick={onExploreServices || onExploreRentals}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-6 text-sm font-semibold text-[#24121A] transition-colors hover:bg-[#D8B66F]"
          >
            Explore Events
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </section>
  );
};
