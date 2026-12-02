import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CalendarCheck,
  CalendarPlus,
  Home,
  Sparkles,
  Users,
} from 'lucide-react';
import { TabId } from '../../types/clinic';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  appointmentCount: number;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'services', label: 'الخدمات', icon: Sparkles },
  { id: 'doctors', label: 'الأطباء', icon: Users },
  { id: 'book', label: 'احجز', icon: CalendarPlus },
  { id: 'appointments', label: 'مواعيدي', icon: CalendarCheck },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  appointmentCount,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-2xl"
    >
      <div className="rounded-[26px] bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_14px_36px_-10px_rgba(15,124,138,0.28)] px-1.5 py-1.5 grid grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[52px] rounded-[20px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer select-none ${
                active ? 'text-[#0B2B3A]' : 'text-[#0B2B3A]/60 hover:text-[#0F7C8A]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="activeNavBlob"
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 380, damping: 28 }
                  }
                  className="absolute inset-0.5 rounded-[18px] bg-gradient-to-b from-[#3FD0D4]/45 to-[#3FD0D4]/22 border border-[#3FD0D4]/50 shadow-[0_6px_18px_-4px_rgba(63,208,212,0.55)]"
                />
              )}

              <span className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    active ? 'text-[#0F7C8A] scale-105' : ''
                  }`}
                />
                {item.id === 'appointments' && appointmentCount > 0 && (
                  <span className="mr-0.5 text-[10px] font-extrabold text-[#0F7C8A] tabular-nums">
                    ({appointmentCount})
                  </span>
                )}
              </span>

              <span
                className={`relative z-10 text-[11px] leading-tight whitespace-nowrap ${
                  active ? 'font-extrabold text-[#0B2B3A]' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
