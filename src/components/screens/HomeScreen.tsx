import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Star,
  Stethoscope,
} from 'lucide-react';
import {
  CLINIC_HIGHLIGHTS,
  DOCTORS,
  JOURNEY_STEPS,
  REVIEWS,
  SERVICES,
  WORKING_HOURS,
  formatIqd,
} from '../../data/clinicData';
import { HeroSection } from '../hero/HeroSection';
import { BeforeAfterSlider } from '../home/BeforeAfterSlider';
import { CountUpNumber } from '../ui/CountUpNumber';
import { GlossyButton } from '../ui/GlossyButton';
import { ProgressRing } from '../ui/ProgressRing';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';

interface HomeScreenProps {
  onNavigateTab: (tab: 'services' | 'doctors' | 'book') => void;
  onBookService: (serviceId: string) => void;
  onBookDoctor: (doctorId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateTab,
  onBookService,
  onBookDoctor,
}) => {
  const prefersReduced = useReducedMotion();
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(0);

  const staggerParent = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: prefersReduced ? 0 : 0.08 },
    },
  };

  const staggerChild = {
    hidden: prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 240, damping: 24 },
    },
  };

  return (
    <div className="space-y-8 pb-6">
      {/* 1. 3D Hero */}
      <HeroSection
        onBookNow={() => onNavigateTab('book')}
        onExploreServices={() => onNavigateTab('services')}
      />

      {/* 2. Animated Stats Strip */}
      <motion.section
        variants={staggerParent}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-30px' }}
        className="grid grid-cols-3 gap-3 sm:gap-5"
      >
        <motion.div variants={staggerChild}>
          <TiltCard className="glass-mint rounded-[24px] p-4 sm:p-5 text-center h-full flex flex-col justify-center">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F7C8A]">
              <CountUpNumber target={5000} prefix="+" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#0B2B3A]/75 mt-1">
              مريض سعيد
            </p>
          </TiltCard>
        </motion.div>

        <motion.div variants={staggerChild}>
          <TiltCard className="glass-card rounded-[24px] p-4 sm:p-5 text-center h-full flex flex-col justify-center">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2B3A]">
              <CountUpNumber target={8} />
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#0B2B3A]/75 mt-1">
              طبيب اختصاصي
            </p>
          </TiltCard>
        </motion.div>

        <motion.div variants={staggerChild}>
          <TiltCard className="glass-mint rounded-[24px] p-4 sm:p-5 text-center h-full flex flex-col justify-center">
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F7C8A]">
              <CountUpNumber target={12} />
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#0B2B3A]/75 mt-1">
              سنة خبرة
            </p>
          </TiltCard>
        </motion.div>
      </motion.section>

      {/* 3. Treatment Journey ("رحلة العلاج") with Animated Progress Rings */}
      <section className="glass-card rounded-[28px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
              رحلة العلاج في ابتسامة
            </h2>
            <p className="text-sm text-[#0B2B3A]/70 mt-1">
              ثلاث خطوات واضحة ومريحة من الاستشارة الأولى حتى إشراقة الابتسامة
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F7C8A]">
            الخطوة {activeJourneyIdx + 1} من {JOURNEY_STEPS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {JOURNEY_STEPS.map((step, idx) => {
            const isActive = idx === activeJourneyIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveJourneyIdx(idx)}
                className={`text-right rounded-[24px] p-4 transition-all cursor-pointer flex flex-col gap-3 border ${
                  isActive
                    ? 'bg-[#E3F6F5]/90 border-[#3FD0D4] aqua-glow'
                    : 'bg-white/65 border-white hover:bg-white/90'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <ProgressRing
                    progress={isActive ? step.progressPercent : step.progressPercent * 0.65}
                    size={54}
                    strokeWidth={5}
                    progressColor={isActive ? '#0F7C8A' : '#3FD0D4'}
                    centerContent={
                      <span className="font-display text-sm font-bold text-[#0B2B3A] tabular-nums">
                        {step.stepNumber}
                      </span>
                    }
                  />
                  <span className="text-xs font-medium text-[#0F7C8A] tabular-nums">
                    {step.durationLabel}
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-base text-[#0B2B3A]">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#0B2B3A]/70 mt-1 leading-relaxed">
                    {step.subtitle}
                  </p>
                </div>

                <div className="mt-auto pt-1">
                  <SmartImage
                    src={step.imageUrl}
                    alt={step.title}
                    className="w-full h-28 rounded-[16px]"
                    fallbackLabel={step.title}
                  />
                  {isActive && (
                    <p className="text-xs text-[#0B2B3A]/85 mt-3 leading-relaxed">
                      {step.detail}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Services Slider */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 px-1">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
              خدماتنا العلاجية والتجميلية
            </h2>
            <p className="text-sm text-[#0B2B3A]/70 mt-0.5">
              أسعار واضحة وثابتة بالدينار العراقي
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('services')}
            className="text-sm font-bold text-[#0F7C8A] hover:text-[#095560] inline-flex items-center gap-1 whitespace-nowrap min-h-[44px] px-2 cursor-pointer"
          >
            <span>كل الخدمات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1 snap-x snap-mandatory">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="snap-start shrink-0 w-[265px] sm:w-[290px]"
            >
              <TiltCard className="glass-card rounded-[28px] p-3.5 h-full flex flex-col">
                <SmartImage
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-40 rounded-[20px]"
                  fallbackLabel={service.name}
                />
                <div className="pt-3.5 px-1 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-[#0B2B3A]">
                      {service.name}
                    </h3>
                    <span className="font-display font-extrabold text-sm text-[#0F7C8A] tabular-nums whitespace-nowrap">
                      {formatIqd(service.priceIqd)}
                    </span>
                  </div>
                  <p className="text-xs text-[#0B2B3A]/70 mt-1.5 leading-relaxed line-clamp-2">
                    {service.description}
                  </p>
                  <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#0B2B3A]/60 tabular-nums">
                      {service.durationMin} دقيقة
                    </span>
                    <GlossyButton
                      size="sm"
                      onClick={() => onBookService(service.id)}
                    >
                      احجز الآن
                    </GlossyButton>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Doctors Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 px-1">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
              نخبة أطباء ابتسامة
            </h2>
            <p className="text-sm text-[#0B2B3A]/70 mt-0.5">
              رعاية متخصصة بلمسة إنسانية دافئة
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('doctors')}
            className="text-sm font-bold text-[#0F7C8A] hover:text-[#095560] inline-flex items-center gap-1 whitespace-nowrap min-h-[44px] px-2 cursor-pointer"
          >
            <span>جميع الأطباء</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DOCTORS.map((doc) => (
            <TiltCard
              key={doc.id}
              className="glass-card rounded-[28px] p-3.5 flex flex-col h-full"
            >
              <SmartImage
                src={doc.imageUrl}
                alt={doc.name}
                className="w-full h-48 rounded-[20px]"
                fallbackLabel={doc.name}
              />
              <div className="pt-3.5 px-1 flex-1 flex flex-col">
                <h3 className="font-display font-bold text-base text-[#0B2B3A]">
                  {doc.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#0F7C8A] font-medium mt-1">
                  <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                  <span>{doc.specialty}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#0B2B3A]/65 mt-2 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[#0B2B3A] font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#3FD0D4] text-[#3FD0D4]" />
                    {doc.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>خبرة {doc.experienceYears} سنوات</span>
                </div>
                <div className="mt-auto pt-4">
                  <GlossyButton
                    variant="mint"
                    size="sm"
                    fullWidth
                    onClick={() => onBookDoctor(doc.id)}
                  >
                    احجز مع الطبيب
                  </GlossyButton>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* 6. Interactive Before/After Slider */}
      <BeforeAfterSlider />

      {/* 7. Clinic Atmosphere Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CLINIC_HIGHLIGHTS.map((item) => (
          <TiltCard
            key={item.id}
            className="glass-mint rounded-[28px] p-3.5 flex flex-col h-full"
          >
            <SmartImage
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-36 rounded-[20px]"
              fallbackLabel={item.title}
            />
            <div className="pt-3 px-1">
              <h3 className="font-display font-bold text-base text-[#0B2B3A]">
                {item.title}
              </h3>
              <p className="text-xs text-[#0B2B3A]/75 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          </TiltCard>
        ))}
      </section>

      {/* 8. Patient Reviews */}
      <section className="space-y-4">
        <div className="px-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
            ماذا يقول مراجعونا
          </h2>
          <p className="text-sm text-[#0B2B3A]/70 mt-0.5">
            آراء حقيقية وتجارب مريحة في عيادة ابتسامة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REVIEWS.map((rev) => (
            <TiltCard key={rev.id} className="glass-card rounded-[28px] p-5 h-full">
              <div className="flex items-start gap-3.5">
                <SmartImage
                  src={rev.imageUrl}
                  alt={rev.patientName}
                  className="w-12 h-12 rounded-2xl shrink-0"
                  fallbackLabel={rev.patientName}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#0B2B3A] truncate">
                      {rev.patientName}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F7C8A] tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#3FD0D4] text-[#3FD0D4]" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#0B2B3A]/60 mt-0.5">
                    <span>{rev.serviceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rev.visitDate}</span>
                  </div>
                  <p className="text-sm text-[#0B2B3A]/85 mt-3 leading-relaxed">
                    «{rev.quote}»
                  </p>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* 9. Working Hours & Final CTA */}
      <section className="glass-card rounded-[28px] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-[#0F7C8A]">
            <Clock className="w-5 h-5" />
            <h2 className="font-display text-xl font-bold text-[#0B2B3A]">
              ساعات العمل والموقع
            </h2>
          </div>

          <div className="divide-y divide-[#0F7C8A]/10">
            {WORKING_HOURS.map((row) => (
              <div
                key={row.day}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <span className="font-semibold text-[#0B2B3A]">{row.day}</span>
                <span
                  className={`tabular-nums ${
                    row.open ? 'text-[#0F7C8A] font-medium' : 'text-[#0B2B3A]/60'
                  }`}
                >
                  {row.hours}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0B2B3A]/70 pt-1">
            <MapPin className="w-4 h-4 text-[#0F7C8A] shrink-0" />
            <span>بغداد · المنصور · شارع ١٤ رمضان · مجمع ابتسامة الطبي</span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[24px] glass-mint p-5 text-center space-y-4">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B2B3A]">
            جاهز لابتسامة أكثر إشراقاً؟
          </h3>
          <p className="text-sm text-[#0B2B3A]/75 leading-relaxed">
            اختر خدمتك وطبيبك ووقتك المفضل خلال دقيقة واحدة دون انتظار.
          </p>
          <GlossyButton
            size="lg"
            fullWidth
            onClick={() => onNavigateTab('book')}
          >
            <span>احجز موعد</span>
            <ArrowLeft className="w-4 h-4" />
          </GlossyButton>
        </div>
      </section>
    </div>
  );
};
