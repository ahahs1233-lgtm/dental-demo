import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Calendar, DollarSign, Lock, Phone, Unlock, X } from 'lucide-react';
import { formatIqd } from '../../data/clinicData';
import { Appointment } from '../../types/clinic';
import { toLocalDateIso } from '../../utils/storage';
import { GlossyButton } from '../ui/GlossyButton';

interface OwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
}

const OWNER_PIN = '1234';

export const OwnerDashboardModal: React.FC<OwnerDashboardModalProps> = ({
  isOpen,
  onClose,
  appointments,
}) => {
  const prefersReduced = useReducedMotion();
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [scope, setScope] = useState<'today' | 'all'>('today');

  const todayIso = toLocalDateIso(new Date());

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.dateIso === todayIso),
    [appointments, todayIso]
  );

  const visibleList = scope === 'today' ? todayAppointments : appointments;

  const todayExpectedIncome = useMemo(
    () => todayAppointments.reduce((sum, a) => sum + a.priceIqd, 0),
    [todayAppointments]
  );

  const totalExpectedIncome = useMemo(
    () => appointments.reduce((sum, a) => sum + a.priceIqd, 0),
    [appointments]
  );

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === OWNER_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('رمز الدخول غير صحيح (الرمز التجريبي: 1234)');
    }
  };

  const handleClose = () => {
    setPinError('');
    setPinInput('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B2B3A]/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="لوحة إدارة عيادة ابتسامة"
        >
          <motion.div
            initial={prefersReduced ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto bg-[#F7FBFC] rounded-t-[30px] sm:rounded-[30px] p-5 sm:p-7 shadow-2xl border border-white"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#0F7C8A]/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#E3F6F5] text-[#0F7C8A] flex items-center justify-center">
                  {unlocked ? (
                    <Unlock className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#0B2B3A]">
                    لوحة إدارة العيادة
                  </h2>
                  <p className="text-xs text-[#0B2B3A]/65">
                    متابعة حجوزات اليوم والدخل المتوقع
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="إغلاق لوحة الإدارة"
                className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/80 text-[#0B2B3A] flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!unlocked ? (
              <form onSubmit={handleUnlock} className="py-6 space-y-4 max-w-sm mx-auto text-center">
                <p className="text-sm text-[#0B2B3A]/80">
                  أدخل رمز الدخول للوصول إلى إحصائيات الإدارة (الرمز التجريبي: <span className="font-bold tabular-nums">1234</span>)
                </p>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  aria-label="رمز الدخول"
                  className="w-full min-h-[52px] rounded-2xl bg-white border border-[#0F7C8A]/20 text-center font-display text-2xl tracking-[0.5em] text-[#0B2B3A] focus:outline-none focus:ring-2 focus:ring-[#3FD0D4]"
                />
                {pinError && (
                  <p className="text-xs font-bold text-rose-600">{pinError}</p>
                )}
                <GlossyButton type="submit" fullWidth size="lg">
                  فتح لوحة الإدارة
                </GlossyButton>
              </form>
            ) : (
              <div className="pt-5 space-y-5">
                {/* Summary KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="glass-mint rounded-[24px] p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[#0B2B3A]/70">
                        مواعيد اليوم
                      </p>
                      <p className="font-display text-3xl font-extrabold text-[#0B2B3A] tabular-nums mt-1">
                        {todayAppointments.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/80 text-[#0F7C8A] flex items-center justify-center">
                      <Calendar className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="glass-card rounded-[24px] p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[#0B2B3A]/70">
                        {scope === 'today'
                          ? 'الدخل المتوقع لليوم'
                          : 'إجمالي الدخل المتوقع'}
                      </p>
                      <p className="font-display text-2xl font-extrabold text-[#0F7C8A] tabular-nums mt-1">
                        {formatIqd(
                          scope === 'today'
                            ? todayExpectedIncome
                            : totalExpectedIncome
                        )}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[#E3F6F5] text-[#0F7C8A] flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                {/* Scope Toggle */}
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display font-bold text-base text-[#0B2B3A]">
                    {scope === 'today' ? 'جدول مواعيد اليوم' : 'كل المواعيد المسجلة'}
                  </h3>
                  <div className="inline-flex gap-1 p-1 rounded-xl bg-[#E3F6F5]">
                    <button
                      type="button"
                      onClick={() => setScope('today')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                        scope === 'today'
                          ? 'bg-[#0F7C8A] text-white'
                          : 'text-[#0B2B3A]/75'
                      }`}
                    >
                      اليوم ({todayAppointments.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setScope('all')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                        scope === 'all'
                          ? 'bg-[#0F7C8A] text-white'
                          : 'text-[#0B2B3A]/75'
                      }`}
                    >
                      الكل ({appointments.length})
                    </button>
                  </div>
                </div>

                {/* Appointments Table / List */}
                {visibleList.length === 0 ? (
                  <div className="rounded-[22px] bg-white/70 p-6 text-center text-sm text-[#0B2B3A]/70">
                    لا توجد مواعيد مسجلة في هذا النطاق.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {visibleList.map((apt) => (
                      <div
                        key={apt.id}
                        className="rounded-[20px] bg-white/85 border border-[#0F7C8A]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-sm text-[#0B2B3A]">
                              {apt.patientName}
                            </span>
                            <span className="text-xs text-[#0B2B3A]/55 tabular-nums">
                              · {apt.bookingCode}
                            </span>
                          </div>
                          <div className="text-xs text-[#0B2B3A]/75">
                            {apt.serviceName} · {apt.doctorName}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[#0F7C8A] tabular-nums">
                            <span>{apt.dateLabel}</span>
                            <span>{apt.timeSlot}</span>
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {apt.patientPhone}
                            </span>
                          </div>
                        </div>

                        <div className="font-display font-extrabold text-sm text-[#0F7C8A] tabular-nums shrink-0">
                          {formatIqd(apt.priceIqd)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
