import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Clock } from 'lucide-react';
import { SERVICES, formatIqd } from '../../data/clinicData';
import { GlossyButton } from '../ui/GlossyButton';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';

interface ServicesScreenProps {
  onSelectServiceToBook: (serviceId: string) => void;
}

const FILTERS = ['الكل', 'رعاية وقائية وتجميل', 'علاج متخصص'] as const;

export const ServicesScreen: React.FC<ServicesScreenProps> = ({
  onSelectServiceToBook,
}) => {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('الكل');

  const filteredServices = SERVICES.filter((s) => {
    if (filter === 'الكل') return true;
    if (filter === 'رعاية وقائية وتجميل') {
      return ['checkup-clean', 'cosmetic-filling', 'whitening'].includes(s.id);
    }
    return ['root-canal', 'orthodontics', 'implant'].includes(s.id);
  });

  return (
    <div className="space-y-6 pb-6">
      <div className="glass-card rounded-[28px] p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2B3A]">
            خدمات عيادة ابتسامة
          </h1>
          <p className="text-sm text-[#0B2B3A]/75 mt-1">
            أسعار واضحة بالدينار العراقي شاملة الاستشارة والفحص الأولي
          </p>
        </div>

        {/* Interactive segmented filter */}
        <div
          role="tablist"
          aria-label="تصنيف الخدمات"
          className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#E3F6F5] self-start sm:self-auto"
        >
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item)}
                className={`relative px-3.5 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap min-h-[38px] cursor-pointer ${
                  active ? 'text-white' : 'text-[#0B2B3A]/75 hover:text-[#0B2B3A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="serviceFilterBlob"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[#0F7C8A] shadow-sm"
                  />
                )}
                <span className="relative z-10">{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {filteredServices.map((service, idx) => (
          <motion.div
            key={service.id}
            layout
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: 'spring',
              stiffness: 240,
              damping: 24,
              delay: prefersReduced ? 0 : idx * 0.05,
            }}
          >
            <TiltCard className="glass-card rounded-[28px] p-4 flex flex-col h-full">
              <SmartImage
                src={service.imageUrl}
                alt={service.name}
                className="w-full h-48 rounded-[22px]"
                fallbackLabel={service.name}
              />

              <div className="pt-4 px-1 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display font-bold text-xl text-[#0B2B3A]">
                    {service.name}
                  </h2>
                  <span className="font-display font-extrabold text-base text-[#0F7C8A] tabular-nums whitespace-nowrap">
                    {formatIqd(service.priceIqd)}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#0B2B3A]/60 mt-1.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#0F7C8A]" />
                  <span>المدة التقديرية: {service.durationMin} دقيقة</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.recommendedSpecialty}</span>
                </div>

                <p className="text-sm text-[#0B2B3A]/80 mt-3 leading-relaxed">
                  {service.description}
                </p>

                <div className="mt-auto pt-5">
                  <GlossyButton
                    fullWidth
                    onClick={() => onSelectServiceToBook(service.id)}
                  >
                    <span>احجز هذه الخدمة</span>
                    <ArrowLeft className="w-4 h-4" />
                  </GlossyButton>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
