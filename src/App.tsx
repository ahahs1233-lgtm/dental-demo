/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Lock } from 'lucide-react';
import { BottomNav } from './components/layout/BottomNav';
import { AppointmentsScreen } from './components/screens/AppointmentsScreen';
import { BookingScreen } from './components/screens/BookingScreen';
import { DoctorsScreen } from './components/screens/DoctorsScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { OwnerDashboardModal } from './components/screens/OwnerDashboardModal';
import { ServicesScreen } from './components/screens/ServicesScreen';
import { GlossyButton } from './components/ui/GlossyButton';
import { Appointment, DailyBrushingEntry, TabId } from './types/clinic';
import {
  loadAppointments,
  loadBrushingHistory,
  saveAppointments,
  saveBrushingHistory,
} from './utils/storage';

const TOP_LINKS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'services', label: 'الخدمات' },
  { id: 'doctors', label: 'الأطباء' },
  { id: 'book', label: 'احجز' },
  { id: 'appointments', label: 'مواعيدي' },
];

export default function App() {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadAppointments()
  );
  const [brushingHistory, setBrushingHistory] = useState<
    Record<string, DailyBrushingEntry>
  >(() => loadBrushingHistory());
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);

  useEffect(() => {
    saveAppointments(appointments);
  }, [appointments]);

  useEffect(() => {
    saveBrushingHistory(brushingHistory);
  }, [brushingHistory]);

  const navigateToTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const handleBookService = (serviceId: string) => {
    setPreselectedServiceId(serviceId);
    setPreselectedDoctorId(null);
    navigateToTab('book');
  };

  const handleBookDoctor = (doctorId: string) => {
    setPreselectedDoctorId(doctorId);
    setPreselectedServiceId(null);
    navigateToTab('book');
  };

  const handleCreateAppointment = (apt: Appointment) => {
    setAppointments((prev) => [apt, ...prev]);
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleToggleBrushing = (
    dateIso: string,
    period: 'morning' | 'night'
  ) => {
    setBrushingHistory((prev) => {
      const current = prev[dateIso] || {
        dateIso,
        morning: false,
        night: false,
      };
      return {
        ...prev,
        [dateIso]: {
          ...current,
          [period]: !current[period],
        },
      };
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7FBFC] text-[#0B2B3A] relative overflow-x-clip">
        {/* Soft background ambient radial washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div className="absolute -top-40 right-[-10%] w-[460px] h-[460px] rounded-full bg-[#3FD0D4]/14 blur-3xl" />
          <div className="absolute top-[42%] left-[-12%] w-[420px] h-[420px] rounded-full bg-[#E3F6F5] blur-3xl" />
        </div>

        {/* Clean 3-Zone Top Header */}
        <header className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigateToTab('home')}
            className="font-display text-2xl font-extrabold text-[#0F7C8A] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M9.5 4.5C6.8 4.5 4.5 6.8 4.5 10C4.5 13.8 6.5 16.5 7.5 20.5C8.1 23 9.4 24.5 10.6 24.5C11.9 24.5 12.4 21.3 14 21.3C15.6 21.3 16.1 24.5 17.4 24.5C18.6 24.5 19.9 23 20.5 20.5C21.5 16.5 23.5 13.8 23.5 10C23.5 6.8 21.2 4.5 18.5 4.5C16.8 4.5 15.5 5.4 14 5.4C12.5 5.4 11.2 4.5 9.5 4.5Z"
                fill="url(#toothLogoGrad)"
                stroke="#0F7C8A"
                strokeWidth="1.6"
              />
              <defs>
                <linearGradient
                  id="toothLogoGrad"
                  x1="4.5"
                  y1="4.5"
                  x2="23.5"
                  y2="24.5"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#B8F3F5" />
                </linearGradient>
              </defs>
            </svg>
            <span>ابتسامة</span>
          </button>

          <nav
            aria-label="روابط الأقسام"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#0B2B3A]/75"
          >
            {TOP_LINKS.map((link) => {
              const active = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateToTab(link.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#0F7C8A] font-bold' : 'hover:text-[#0B2B3A]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="desktopNavUnderline"
                      className="absolute bottom-0 right-0 left-0 h-0.5 rounded-full bg-[#3FD0D4]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <GlossyButton
              size="sm"
              onClick={() => navigateToTab('book')}
            >
              احجز موعد
            </GlossyButton>
          </div>
        </header>

        {/* Main Screen Container */}
        <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-3 pb-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            >
              {activeTab === 'home' && (
                <HomeScreen
                  onNavigateTab={(tab) => navigateToTab(tab)}
                  onBookService={handleBookService}
                  onBookDoctor={handleBookDoctor}
                />
              )}

              {activeTab === 'services' && (
                <ServicesScreen onSelectServiceToBook={handleBookService} />
              )}

              {activeTab === 'doctors' && (
                <DoctorsScreen onSelectDoctorToBook={handleBookDoctor} />
              )}

              {activeTab === 'book' && (
                <BookingScreen
                  initialServiceId={preselectedServiceId}
                  initialDoctorId={preselectedDoctorId}
                  appointments={appointments}
                  onCreateAppointment={handleCreateAppointment}
                  onGoToAppointments={() => navigateToTab('appointments')}
                />
              )}

              {activeTab === 'appointments' && (
                <AppointmentsScreen
                  appointments={appointments}
                  onCancelAppointment={handleCancelAppointment}
                  brushingHistory={brushingHistory}
                  onToggleBrushing={handleToggleBrushing}
                  onGoToBooking={() => navigateToTab('book')}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Calm Footer with Demo Note & Owner Dashboard Lock Icon */}
          <footer className="mt-10 pt-6 pb-4 border-t border-[#0F7C8A]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0B2B3A]/75">
                نموذج تجريبي من أحمد ديجتل
              </p>
              <p className="text-[11px] text-[#0B2B3A]/55">
                تطبيق تجريبي للعرض التفاعلي — تُحفظ المواعيد محلياً في متصفحك ولا يتم إرسال أي بيانات.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOwnerModalOpen(true)}
              aria-label="فتح لوحة إدارة العيادة"
              title="لوحة إدارة العيادة"
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/70 hover:bg-white border border-[#0F7C8A]/15 text-[#0F7C8A]/75 hover:text-[#0F7C8A] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          </footer>
        </main>

        {/* Floating Glass Bottom Navigation */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={navigateToTab}
          appointmentCount={appointments.length}
        />

        {/* PIN-protected Owner Dashboard */}
        <OwnerDashboardModal
          isOpen={ownerModalOpen}
          onClose={() => setOwnerModalOpen(false)}
          appointments={appointments}
        />
      </div>
    </MotionConfig>
  );
}
