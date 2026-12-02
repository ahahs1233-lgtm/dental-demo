import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CalendarCheck,
  Check,
  Clock,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import { DOCTORS, SERVICES, TIME_SLOTS, formatIqd } from '../../data/clinicData';
import { Appointment } from '../../types/clinic';
import {
  getBookedSlotsForDoctorAndDate,
  getNext7Days,
} from '../../utils/storage';
import { GlossyButton } from '../ui/GlossyButton';
import { ProgressRing } from '../ui/ProgressRing';
import { SmartImage } from '../ui/SmartImage';

interface BookingScreenProps {
  initialServiceId?: string | null;
  initialDoctorId?: string | null;
  appointments: Appointment[];
  onCreateAppointment: (apt: Appointment) => void;
  onGoToAppointments: () => void;
}

export const BookingScreen: React.FC<BookingScreenProps> = ({
  initialServiceId,
  initialDoctorId,
  appointments,
  onCreateAppointment,
  onGoToAppointments,
}) => {
  const prefersReduced = useReducedMotion();
  const days = useMemo(() => getNext7Days(), []);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || SERVICES[0].id
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    initialDoctorId || DOCTORS[0].id
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(days[0].dateIso);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  // Sync preselected service or doctor when arriving from another tab
  useEffect(() => {
    if (initialServiceId) {
      setSelectedServiceId(initialServiceId);
      const matchedSvc = SERVICES.find((s) => s.id === initialServiceId);
      if (matchedSvc && !initialDoctorId) {
        const recDoc = DOCTORS.find(
          (d) => d.specialty === matchedSvc.recommendedSpecialty
        );
        if (recDoc) setSelectedDoctorId(recDoc.id);
      }
    }
  }, [initialServiceId, initialDoctorId]);

  useEffect(() => {
    if (initialDoctorId) {
      setSelectedDoctorId(initialDoctorId);
    }
  }, [initialDoctorId]);

  const selectedService =
    SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];
  const selectedDoctor =
    DOCTORS.find((d) => d.id === selectedDoctorId) || DOCTORS[0];
  const selectedDay =
    days.find((d) => d.dateIso === selectedDateIso) || days[0];

  const bookedSlots = useMemo(
    () =>
      getBookedSlotsForDoctorAndDate(
        selectedDoctorId,
        selectedDateIso,
        appointments
      ),
    [selectedDoctorId, selectedDateIso, appointments]
  );

  // Clear selected slot if it becomes booked after changing doctor or date
  useEffect(() => {
    if (selectedTimeSlot && bookedSlots.has(selectedTimeSlot)) {
      setSelectedTimeSlot('');
    }
  }, [bookedSlots, selectedTimeSlot]);

  // Compute completion progress ring (0 - 100)
  const completionPercent = useMemo(() => {
    let score = 25; // service & doctor defaults selected
    if (selectedDoctorId) score += 25;
    if (selectedTimeSlot) score += 25;
    if (patientName.trim().length >= 2 && patientPhone.trim().length >= 8) {
      score += 25;
    }
    return score;
  }, [selectedDoctorId, selectedTimeSlot, patientName, patientPhone]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedTimeSlot) {
      setErrorMsg('يرجى اختيار وقت متاح للموعد.');
      return;
    }
    if (patientName.trim().length < 2) {
      setErrorMsg('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    const cleanPhone = patientPhone.replace(/\s+/g, '');
    if (!/^[0-9+]{8,15}$/.test(cleanPhone)) {
      setErrorMsg('يرجى إدخال رقم هاتف صحيح (مثال: 07701234567).');
      return;
    }

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      bookingCode: `IB-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      priceIqd: selectedService.priceIqd,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      dateIso: selectedDay.dateIso,
      dateLabel: selectedDay.fullLabel,
      timeSlot: selectedTimeSlot,
      patientName: patientName.trim(),
      patientPhone: cleanPhone,
      createdAt: new Date().toISOString(),
    };

    onCreateAppointment(newAppointment);
    setConfirmedAppointment(newAppointment);
  };

  const resetForNewBooking = () => {
    setConfirmedAppointment(null);
    setSelectedTimeSlot('');
    setPatientName('');
    setPatientPhone('');
    setErrorMsg('');
  };

  return (
    <div className="pb-6">
      <AnimatePresence mode="wait">
        {confirmedAppointment ? (
          <motion.div
            key="booking-success"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="max-w-xl mx-auto glass-card rounded-[32px] p-6 sm:p-8 text-center space-y-6"
          >
            <div className="flex justify-center">
              <ProgressRing
                progress={100}
                size={96}
                strokeWidth={7}
                progressColor="#0F7C8A"
                centerContent={
                  <motion.div
                    initial={prefersReduced ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 360,
                      damping: 18,
                      delay: 0.15,
                    }}
                    className="w-16 h-16 rounded-full bg-gradient-to-br from-[#3FD0D4] to-[#0F7C8A] text-white flex items-center justify-center aqua-glow"
                  >
                    <Check className="w-8 h-8 stroke-[2.8]" />
                  </motion.div>
                }
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0F7C8A] tracking-wide tabular-nums">
                رقم الحجز · {confirmedAppointment.bookingCode}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2B3A]">
                تم تأكيد موعدك بنجاح!
              </h1>
              <p className="text-sm text-[#0B2B3A]/75">
                حفظنا تفاصيل موعدك في قائمة مواعيدك على هذا الجهاز لسهولة المتابعة.
              </p>
            </div>

            <div className="rounded-[24px] glass-mint p-5 text-right space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 py-1 border-b border-[#0F7C8A]/10">
                <span className="text-[#0B2B3A]/65">الخدمة</span>
                <span className="font-bold text-[#0B2B3A]">
                  {confirmedAppointment.serviceName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-1 border-b border-[#0F7C8A]/10">
                <span className="text-[#0B2B3A]/65">الطبيب</span>
                <span className="font-bold text-[#0B2B3A]">
                  {confirmedAppointment.doctorName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-1 border-b border-[#0F7C8A]/10">
                <span className="text-[#0B2B3A]/65">التاريخ والوقت</span>
                <span className="font-bold text-[#0B2B3A] tabular-nums">
                  {confirmedAppointment.dateLabel} · {confirmedAppointment.timeSlot}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-1 border-b border-[#0F7C8A]/10">
                <span className="text-[#0B2B3A]/65">اسم المراجع</span>
                <span className="font-bold text-[#0B2B3A]">
                  {confirmedAppointment.patientName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-[#0B2B3A]/65">التكلفة المتوقعة</span>
                <span className="font-display font-extrabold text-base text-[#0F7C8A] tabular-nums">
                  {formatIqd(confirmedAppointment.priceIqd)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <GlossyButton fullWidth size="lg" onClick={onGoToAppointments}>
                <CalendarCheck className="w-4 h-4" />
                <span>عرض مواعيدي</span>
              </GlossyButton>
              <GlossyButton
                variant="mint"
                fullWidth
                size="lg"
                onClick={resetForNewBooking}
              >
                حجز موعد آخر
              </GlossyButton>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="booking-form"
            onSubmit={handleConfirm}
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* Header with live progress ring */}
            <div className="glass-card rounded-[28px] p-5 sm:p-6 flex items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2B3A]">
                  احجز موعدك في دقيقة
                </h1>
                <p className="text-sm text-[#0B2B3A]/70 mt-1">
                  اختر الخدمة والطبيب والوقت المناسب لك مباشرة
                </p>
              </div>
              <ProgressRing
                progress={completionPercent}
                size={60}
                strokeWidth={5}
                progressColor="#0F7C8A"
                centerContent={
                  <span className="text-xs font-extrabold text-[#0F7C8A] tabular-nums">
                    {completionPercent}%
                  </span>
                }
              />
            </div>

            {/* Step 1: Choose Service */}
            <section className="glass-card rounded-[28px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-[#0B2B3A]">
                  ١. اختر الخدمة
                </h2>
                <span className="text-xs font-semibold text-[#0F7C8A] tabular-nums">
                  {formatIqd(selectedService.priceIqd)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SERVICES.map((svc) => {
                  const active = svc.id === selectedServiceId;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setSelectedServiceId(svc.id)}
                      className={`relative text-right rounded-[22px] p-3.5 transition-all cursor-pointer border flex items-center gap-3 min-h-[68px] ${
                        active
                          ? 'bg-[#E3F6F5] border-[#3FD0D4] aqua-glow'
                          : 'bg-white/65 border-white hover:bg-white'
                      }`}
                    >
                      <SmartImage
                        src={svc.imageUrl}
                        alt={svc.name}
                        className="w-14 h-14 rounded-2xl shrink-0"
                        fallbackLabel={svc.name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-sm text-[#0B2B3A] truncate">
                          {svc.name}
                        </div>
                        <div className="text-xs font-bold text-[#0F7C8A] mt-0.5 tabular-nums">
                          {formatIqd(svc.priceIqd)}
                        </div>
                      </div>
                      {active && (
                        <span className="w-6 h-6 rounded-full bg-[#0F7C8A] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Choose Doctor */}
            <section className="glass-card rounded-[28px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-lg text-[#0B2B3A]">
                  ٢. اختر الطبيب
                </h2>
                <span className="text-xs text-[#0B2B3A]/65">
                  الموصى به: {selectedService.recommendedSpecialty}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOCTORS.map((doc) => {
                  const active = doc.id === selectedDoctorId;
                  const isRecommended =
                    doc.specialty === selectedService.recommendedSpecialty;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDoctorId(doc.id)}
                      className={`text-right rounded-[22px] p-3.5 transition-all cursor-pointer border flex items-center gap-3.5 min-h-[72px] ${
                        active
                          ? 'bg-[#E3F6F5] border-[#3FD0D4] aqua-glow'
                          : 'bg-white/65 border-white hover:bg-white'
                      }`}
                    >
                      <SmartImage
                        src={doc.imageUrl}
                        alt={doc.name}
                        className="w-14 h-14 rounded-2xl shrink-0"
                        fallbackLabel={doc.name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-sm text-[#0B2B3A] truncate">
                            {doc.name}
                          </span>
                          {isRecommended && (
                            <Sparkles className="w-3.5 h-3.5 text-[#0F7C8A] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-[#0B2B3A]/65 mt-0.5">
                          {doc.specialty} · خبرة {doc.experienceYears} سنوات
                        </div>
                      </div>
                      {active && (
                        <span className="w-6 h-6 rounded-full bg-[#0F7C8A] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Date (Next 7 days) & Time Slots */}
            <section className="glass-card rounded-[28px] p-5 space-y-5">
              <h2 className="font-display font-bold text-lg text-[#0B2B3A]">
                ٣. اختر اليوم والوقت
              </h2>

              {/* Horizontal 7-day selector */}
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {days.map((day) => {
                  const active = day.dateIso === selectedDateIso;
                  return (
                    <button
                      key={day.dateIso}
                      type="button"
                      onClick={() => setSelectedDateIso(day.dateIso)}
                      className={`shrink-0 min-w-[78px] rounded-[20px] px-3 py-3 text-center transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#0F7C8A] text-white border-[#0F7C8A] aqua-glow'
                          : 'bg-white/75 text-[#0B2B3A] border-white hover:bg-white'
                      }`}
                    >
                      <div
                        className={`text-[11px] font-medium ${
                          active ? 'text-[#E3F6F5]' : 'text-[#0B2B3A]/65'
                        }`}
                      >
                        {day.dayName}
                      </div>
                      <div className="font-display text-lg font-extrabold tabular-nums mt-0.5">
                        {day.dayNumber}
                      </div>
                      <div
                        className={`text-[10px] ${
                          active ? 'text-white/85' : 'text-[#0B2B3A]/55'
                        }`}
                      >
                        {day.monthName}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Time slots */}
              <div>
                <div className="flex items-center justify-between text-xs text-[#0B2B3A]/65 mb-2.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0F7C8A]" />
                    الأوقات المتاحة ليوم {selectedDay.fullLabel}
                  </span>
                  <span>المواعيد الرمادية محجوزة مسبقاً</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.has(slot);
                    const active = selectedTimeSlot === slot && !isBooked;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`min-h-[46px] rounded-2xl px-3 py-2 text-sm font-bold tabular-nums transition-all border ${
                          isBooked
                            ? 'bg-slate-200/75 text-slate-400 border-slate-200/80 cursor-not-allowed line-through'
                            : active
                              ? 'bg-[#3FD0D4] text-[#0B2B3A] border-[#0F7C8A] aqua-glow cursor-pointer'
                              : 'bg-white/80 text-[#0B2B3A] border-white hover:border-[#3FD0D4] cursor-pointer'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Step 4: Patient Details & Confirmation */}
            <section className="glass-card rounded-[28px] p-5 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0B2B3A]">
                ٤. بيانات الحجز والتأكيد
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B2B3A]/80 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#0F7C8A]" />
                    الاسم الكامل
                  </span>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="مثال: سيف الدين محمد"
                    className="w-full min-h-[48px] rounded-2xl bg-white/85 border border-[#0F7C8A]/15 px-4 text-sm text-[#0B2B3A] placeholder:text-[#0B2B3A]/40 focus:outline-none focus:ring-2 focus:ring-[#3FD0D4]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[#0B2B3A]/80 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0F7C8A]" />
                    رقم الهاتف
                  </span>
                  <input
                    type="tel"
                    dir="ltr"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="0770 123 4567"
                    className="w-full min-h-[48px] rounded-2xl bg-white/85 border border-[#0F7C8A]/15 px-4 text-sm text-right text-[#0B2B3A] placeholder:text-[#0B2B3A]/40 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3FD0D4]"
                  />
                </label>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              {/* Live summary bar */}
              <div className="rounded-[22px] glass-mint p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="font-bold text-[#0B2B3A]">
                    {selectedService.name} · {selectedDoctor.name}
                  </div>
                  <div className="text-[#0B2B3A]/70 tabular-nums">
                    {selectedDay.fullLabel}
                    {selectedTimeSlot ? ` · الساعة ${selectedTimeSlot}` : ' · اختر الوقت'}
                    {' · '}
                    <span className="font-bold text-[#0F7C8A]">
                      {formatIqd(selectedService.priceIqd)}
                    </span>
                  </div>
                </div>

                <GlossyButton type="submit" size="lg">
                  تأكيد الحجز
                </GlossyButton>
              </div>
            </section>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
