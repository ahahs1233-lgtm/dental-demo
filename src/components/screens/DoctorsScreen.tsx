import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Calendar, Star, Stethoscope } from 'lucide-react';
import { DOCTORS } from '../../data/clinicData';
import { GlossyButton } from '../ui/GlossyButton';
import { SmartImage } from '../ui/SmartImage';
import { TiltCard } from '../ui/TiltCard';

interface DoctorsScreenProps {
  onSelectDoctorToBook: (doctorId: string) => void;
}

export const DoctorsScreen: React.FC<DoctorsScreenProps> = ({
  onSelectDoctorToBook,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <div className="space-y-6 pb-6">
      <div className="glass-card rounded-[28px] p-5 sm:p-7">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2B3A]">
          أطباء عيادة ابتسامة
        </h1>
        <p className="text-sm text-[#0B2B3A]/75 mt-1">
          فريق طبي متخصص يجمع بين الخبرة الطويلة والأسلوب الهادئ المريح
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DOCTORS.map((doc, idx) => (
          <motion.div
            key={doc.id}
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: 'spring',
              stiffness: 240,
              damping: 24,
              delay: prefersReduced ? 0 : idx * 0.06,
            }}
          >
            <TiltCard className="glass-card rounded-[28px] p-4 sm:p-5 h-full flex flex-col sm:flex-row gap-4">
              <SmartImage
                src={doc.imageUrl}
                alt={doc.name}
                className="w-full sm:w-44 h-56 sm:h-auto rounded-[22px] shrink-0"
                fallbackLabel={doc.name}
              />

              <div className="flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-xl text-[#0B2B3A]">
                      {doc.name}
                    </h2>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0F7C8A] mt-1">
                      <Stethoscope className="w-4 h-4 shrink-0" />
                      <span>{doc.specialty}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-bold text-[#0B2B3A] tabular-nums shrink-0">
                    <Star className="w-4 h-4 fill-[#3FD0D4] text-[#3FD0D4]" />
                    <span>{doc.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B2B3A]/65 mt-2.5 tabular-nums">
                  <span>خبرة {doc.experienceYears} سنوات</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.reviewCount} تقييم</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0F7C8A]" />
                    {doc.availableDays}
                  </span>
                </div>

                <p className="text-sm text-[#0B2B3A]/80 mt-3 leading-relaxed">
                  {doc.bio}
                </p>

                <div className="mt-auto pt-4">
                  <GlossyButton
                    fullWidth
                    onClick={() => onSelectDoctorToBook(doc.id)}
                  >
                    احجز مع {doc.name.split(' ').slice(0, 2).join(' ')}
                  </GlossyButton>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
