import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, MoveHorizontal, Sparkles } from 'lucide-react';
import { HERO_FALLBACK_IMAGE } from '../../data/clinicData';
import { GlossyButton } from '../ui/GlossyButton';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';
import { detectWebGLCapability } from './Tooth3DScene';

const LazyTooth3DScene = lazy(() => import('./Tooth3DScene'));

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface HeroSectionProps {
  onBookNow: () => void;
  onExploreServices: () => void;
}

const FallbackHeroCard: React.FC = () => (
  <TiltCard className="w-full h-full rounded-[28px] overflow-hidden glass-card p-2">
    <div className="relative w-full h-full rounded-[22px] overflow-hidden">
      <SmartImage
        src={HERO_FALLBACK_IMAGE}
        alt="عيادة ابتسامة — رعاية أسنان عصرية"
        loading="eager"
        className="w-full h-full"
        fallbackLabel="عيادة ابتسامة لطب الأسنان"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B3A]/55 via-transparent to-transparent" />
      <div className="absolute bottom-4 right-4 left-4 text-white text-sm font-medium">
        عناية لطيفة · تجهيز رقمي متكامل
      </div>
    </div>
  </TiltCard>
);

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBookNow,
  onExploreServices,
}) => {
  const prefersReduced = useReducedMotion() ?? false;
  const [webGLOk, setWebGLOk] = useState(true);

  useEffect(() => {
    const { supported } = detectWebGLCapability();
    setWebGLOk(supported);
  }, []);

  return (
    <section className="relative overflow-hidden rounded-[32px] glass-card px-5 py-7 sm:px-8 sm:py-10 lg:px-10">
      {/* Soft ambient aqua glow behind the 3D viewport */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#3FD0D4]/22 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#0F7C8A]/12 blur-3xl"
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Copy & Primary CTA */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="lg:col-span-6 text-center lg:text-right order-2 lg:order-1 space-y-5"
        >
          <p className="text-xs sm:text-sm font-semibold text-[#0F7C8A] tracking-wide">
            عيادة ابتسامة · بغداد · رعاية أسنان هادئة بدون توتر
          </p>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B2B3A] leading-[1.22]">
            ابتسامتك تستحق الأفضل
          </h1>

          <p className="text-[#0B2B3A]/75 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            تجربة علاج أسنان ناعمة تشبه استراحة هادئة؛ حجز فوري خلال ثوانٍ، أطباء اختصاصيون، وأسعار واضحة بالدينار العراقي قبل زيارتك.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
            <GlossyButton size="lg" onClick={onBookNow}>
              <span>احجز موعد</span>
              <ArrowLeft className="w-4 h-4" />
            </GlossyButton>
            <GlossyButton variant="mint" size="lg" onClick={onExploreServices}>
              <span>استكشف الخدمات</span>
            </GlossyButton>
          </div>
        </motion.div>

        {/* 3D Tooth Canvas Stage with WebGL Fallback */}
        <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center">
          <div className="relative w-full max-w-[360px] lg:max-w-none h-[290px] sm:h-[340px] lg:h-[380px] rounded-[28px] bg-gradient-to-b from-[#E3F6F5]/75 via-[#F7FBFC]/60 to-[#E3F6F5]/40 border border-white/90 shadow-[inset_0_2px_18px_rgba(63,208,212,0.16)] overflow-hidden">
            {webGLOk ? (
              <WebGLErrorBoundary fallback={<FallbackHeroCard />}>
                <Suspense fallback={<FallbackHeroCard />}>
                  <LazyTooth3DScene
                    reducedMotion={prefersReduced}
                    onWebGLContextLost={() => setWebGLOk(false)}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            ) : (
              <FallbackHeroCard />
            )}

            {webGLOk && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 text-[11px] font-semibold text-[#0F7C8A]/90 whitespace-nowrap">
                <MoveHorizontal className="w-3.5 h-3.5" />
                <span>اسحب لتدوير السن</span>
                <Sparkles className="w-3 h-3 text-[#3FD0D4]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
