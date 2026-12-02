import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Flame,
  Moon,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { formatIqd } from '../../data/clinicData';
import { Appointment, DailyBrushingEntry } from '../../types/clinic';
import { toLocalDateIso } from '../../utils/storage';
import { GlossyButton } from '../ui/GlossyButton';
import { ProgressRing } from '../ui/ProgressRing';
import { TiltCard } from '../ui/TiltCard';

interface AppointmentsScreenProps {
  appointments: Appointment[];
  onCancelAppointment: (id: string) => void;
  brushingHistory: Record<string, DailyBrushingEntry>;
  onToggleBrushing: (dateIso: string, period: 'morning' | 'night') => void;
  onGoToBooking: () => void;
}

const SHORT_ARABIC_DAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export const AppointmentsScreen: React.FC<AppointmentsScreenProps> = ({
  appointments,
  onCancelAppointment,
  brushingHistory,
  onToggleBrushing,
  onGoToBooking,
}) => {
  const prefersReduced = useReducedMotion();
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const todayIso = toLocalDateIso(new Date());
  const todayLog = brushingHistory[todayIso] || {
    dateIso: todayIso,
    morning: false,
    night: false,
  };

  const todayPercent =
    (todayLog.morning ? 50 : 0) + (todayLog.night ? 50 : 0);

  // Build last 7 days habit history & streak
  const last7Days = useMemo(() => {
    const list: { dateIso: string; label: string; progress: number; isToday: boolean }[] = [];
    const base = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      const iso = toLocalDateIso(d);
      const entry = brushingHistory[iso];
      const progress = (entry?.morning ? 50 : 0) + (entry?.night ? 50 : 0);
      list.push({
        dateIso: iso,
        label: i === 0 ? 'اليوم' : SHORT_ARABIC_DAYS[d.getDay()],
        progress,
        isToday: i === 0,
      });
    }
    return list;
  }, [brushingHistory]);

  const streakDays = useMemo(() => {
    let count = 0;
    for (let i = last7Days.length - 1; i >= 0; i--) {
      if (last7Days[i].progress > 0) count++;
      else break;
    }
    return count;
  }, [last7Days]);

  return (
    <div className="space-y-6 pb-6">
      {/* 1. Daily Brushing Tracker (Quip-inspired rings & friendly habit checkboxes) */}
      <TiltCard className="glass-card rounded-[28px] p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ProgressRing
              progress={todayPercent}
              size={84}
              strokeWidth={7}
              progressColor={todayPercent === 100 ? '#0F7C8A' : '#3FD0D4'}
              centerContent={
                <span className="font-display text-lg font-extrabold text-[#0B2B3A] tabular-nums">
                  {todayPercent}%
                </span>
              }
            />
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B2B3A]">
                متابعة تنظيف الأسنان اليومي
              </h1>
              <p className="text-sm text-[#0B2B3A]/70 mt-0.5">
                {todayPercent === 100
                  ? 'أحسنت! أتممت روتين العناية لليوم كاملاً.'
                  : todayPercent === 50
                    ? 'بداية رائعة! بقيت جلسة المساء لابتسامة محمية.'
                    : 'سجّل تنظيف أسنانك صباحاً ومساءً للحفاظ على صحة اللثة.'}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0F7C8A] self-start sm:self-center">
            <Flame className="w-4 h-4 text-[#3FD0D4]" />
            <span className="tabular-nums">سلسلة {streakDays} أيام</span>
          </div>
        </div>

        {/* Morning & Night Checkboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onToggleBrushing(todayIso, 'morning')}
            aria-pressed={todayLog.morning}
            className={`min-h-[68px] rounded-[22px] p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              todayLog.morning
                ? 'bg-[#E3F6F5] border-[#3FD0D4] aqua-glow'
                : 'bg-white/75 border-white hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-3 text-right">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                  todayLog.morning
                    ? 'bg-[#0F7C8A] text-white'
                    : 'bg-[#E3F6F5] text-[#0F7C8A]'
                }`}
              >
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base text-[#0B2B3A]">
                  تنظيف الصباح
                </div>
                <div className="text-xs text-[#0B2B3A]/65">
                  دقيقتان بعد الإفطار
                </div>
              </div>
            </div>

            <div
              className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-colors ${
                todayLog.morning
                  ? 'bg-[#0F7C8A] border-[#0F7C8A] text-white'
                  : 'border-[#0F7C8A]/30 bg-white'
              }`}
            >
              {todayLog.morning && <Check className="w-4 h-4 stroke-[2.8]" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onToggleBrushing(todayIso, 'night')}
            aria-pressed={todayLog.night}
            className={`min-h-[68px] rounded-[22px] p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              todayLog.night
                ? 'bg-[#E3F6F5] border-[#3FD0D4] aqua-glow'
                : 'bg-white/75 border-white hover:bg-white'
            }`}
          >
            <div className="flex items-center gap-3 text-right">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                  todayLog.night
                    ? 'bg-[#0F7C8A] text-white'
                    : 'bg-[#E3F6F5] text-[#0F7C8A]'
                }`}
              >
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base text-[#0B2B3A]">
                  تنظيف المساء
                </div>
                <div className="text-xs text-[#0B2B3A]/65">
                  قبل النوم مع الخيط الطبي
                </div>
              </div>
            </div>

            <div
              className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-colors ${
                todayLog.night
                  ? 'bg-[#0F7C8A] border-[#0F7C8A] text-white'
                  : 'border-[#0F7C8A]/30 bg-white'
              }`}
            >
              {todayLog.night && <Check className="w-4 h-4 stroke-[2.8]" />}
            </div>
          </button>
        </div>

        {/* 7-day miniature progress rings */}
        <div className="pt-2 border-t border-[#0F7C8A]/10">
          <div className="grid grid-cols-7 gap-2 text-center">
            {last7Days.map((day) => (
              <div key={day.dateIso} className="flex flex-col items-center gap-1.5">
                <ProgressRing
                  progress={day.progress}
                  size={38}
                  strokeWidth={4}
                  progressColor={day.progress === 100 ? '#0F7C8A' : '#3FD0D4'}
                  centerContent={
                    day.progress === 100 ? (
                      <Check className="w-3.5 h-3.5 text-[#0F7C8A]" />
                    ) : null
                  }
                />
                <span
                  className={`text-[11px] ${
                    day.isToday
                      ? 'font-bold text-[#0F7C8A]'
                      : 'text-[#0B2B3A]/60'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </TiltCard>

      {/* 2. Saved Appointments List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 px-1">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
              مواعيدي المحجوزة
            </h2>
            <p className="text-sm text-[#0B2B3A]/70 mt-0.5 tabular-nums">
              لديك {appointments.length} مواعيد مسجلة
            </p>
          </div>
          <GlossyButton size="sm" onClick={onGoToBooking}>
            + موعد جديد
          </GlossyButton>
        </div>

        {appointments.length === 0 ? (
          <div className="glass-card rounded-[28px] p-8 text-center space-y-4">
            <p className="text-base font-bold text-[#0B2B3A]">
              لا توجد مواعيد محجوزة حالياً
            </p>
            <p className="text-sm text-[#0B2B3A]/70">
              يمكنك حجز موعدك القادم خلال أقل من دقيقة واختيار الطبيب والوقت المناسبين.
            </p>
            <GlossyButton onClick={onGoToBooking}>احجز موعدك الآن</GlossyButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {appointments.map((apt) => {
                const confirming = confirmCancelId === apt.id;
                return (
                  <motion.div
                    key={apt.id}
                    layout
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className="glass-card rounded-[28px] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-[#0F7C8A] tabular-nums">
                            {apt.bookingCode}
                          </span>
                          <h3 className="font-display font-bold text-lg text-[#0B2B3A]">
                            {apt.serviceName}
                          </h3>
                        </div>
                        <span className="font-display font-extrabold text-sm text-[#0F7C8A] tabular-nums">
                          {formatIqd(apt.priceIqd)}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs sm:text-sm text-[#0B2B3A]/75">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-[#0F7C8A] shrink-0" />
                          <span>
                            {apt.doctorName} · المراجع: {apt.patientName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <Calendar className="w-4 h-4 text-[#0F7C8A] shrink-0" />
                          <span>{apt.dateLabel}</span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <Clock className="w-4 h-4 text-[#0F7C8A] shrink-0" />
                          <span>الساعة {apt.timeSlot}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#0F7C8A]/10 flex items-center justify-end gap-2">
                      {confirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="min-h-[42px] px-4 rounded-xl text-xs font-bold text-[#0B2B3A] bg-white border border-[#0F7C8A]/15 cursor-pointer"
                          >
                            تراجع
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onCancelAppointment(apt.id);
                              setConfirmCancelId(null);
                            }}
                            className="min-h-[42px] px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
                          >
                            تأكيد الإلغاء
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(apt.id)}
                          className="min-h-[42px] px-4 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>إلغاء الموعد</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
};
