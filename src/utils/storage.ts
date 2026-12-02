import { Appointment, DailyBrushingEntry } from '../types/clinic';

const APPOINTMENTS_KEY = 'ibtisama_appointments_v1';
const BRUSHING_KEY = 'ibtisama_brushing_v1';

export interface DayOption {
  dateIso: string;
  dayName: string;
  dayNumber: string;
  monthName: string;
  fullLabel: string;
  isToday: boolean;
}

const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ARABIC_MONTHS = [
  'كانون الثاني',
  'شباط',
  'آذار',
  'نيسان',
  'أيار',
  'حزيران',
  'تموز',
  'آب',
  'أيلول',
  'تشرين الأول',
  'تشرين الثاني',
  'كانون الأول',
];

export function toLocalDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNext7Days(): DayOption[] {
  const days: DayOption[] = [];
  const base = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dayName = i === 0 ? 'اليوم' : i === 1 ? 'غداً' : ARABIC_DAYS[d.getDay()];
    const dayNumber = String(d.getDate());
    const monthName = ARABIC_MONTHS[d.getMonth()];
    days.push({
      dateIso: toLocalDateIso(d),
      dayName,
      dayNumber,
      monthName,
      fullLabel: `${ARABIC_DAYS[d.getDay()]} ${dayNumber} ${monthName}`,
      isToday: i === 0,
    });
  }
  return days;
}

function getInitialSeedAppointments(): Appointment[] {
  const days = getNext7Days();
  const today = days[0];
  const tomorrow = days[1];
  return [
    {
      id: 'seed-1',
      bookingCode: 'IB-4012',
      serviceId: 'checkup-clean',
      serviceName: 'فحص وتنظيف',
      priceIqd: 15000,
      doctorId: 'dr-sara',
      doctorName: 'د. سارة المنصور',
      dateIso: today.dateIso,
      dateLabel: today.fullLabel,
      timeSlot: '11:00 ص',
      patientName: 'آمنة كريم',
      patientPhone: '07701234567',
      createdAt: new Date().toISOString(),
      isDemoSeed: true,
    },
    {
      id: 'seed-2',
      bookingCode: 'IB-4018',
      serviceId: 'whitening',
      serviceName: 'تبييض الأسنان',
      priceIqd: 120000,
      doctorId: 'dr-sara',
      doctorName: 'د. سارة المنصور',
      dateIso: today.dateIso,
      dateLabel: today.fullLabel,
      timeSlot: '05:00 م',
      patientName: 'علي حسين',
      patientPhone: '07809876543',
      createdAt: new Date().toISOString(),
      isDemoSeed: true,
    },
    {
      id: 'seed-3',
      bookingCode: 'IB-4025',
      serviceId: 'implant',
      serviceName: 'زراعة سن',
      priceIqd: 350000,
      doctorId: 'dr-zaid',
      doctorName: 'د. زيد الربيعي',
      dateIso: tomorrow.dateIso,
      dateLabel: tomorrow.fullLabel,
      timeSlot: '12:30 م',
      patientName: 'مهند طارق',
      patientPhone: '07714567890',
      createdAt: new Date().toISOString(),
      isDemoSeed: true,
    },
  ];
}

export function loadAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) {
      const seed = getInitialSeedAppointments();
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return getInitialSeedAppointments();
  }
}

export function saveAppointments(list: Appointment[]): void {
  try {
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors gracefully
  }
}

/**
 * Deterministic clinic-busy slots per doctor+date so some slots appear realistically booked
 * even before the user books, combined with actual saved appointments.
 */
export function getBookedSlotsForDoctorAndDate(
  doctorId: string,
  dateIso: string,
  appointments: Appointment[]
): Set<string> {
  const booked = new Set<string>();
  // Existing saved appointments for that doctor & date
  for (const apt of appointments) {
    if (apt.doctorId === doctorId && apt.dateIso === dateIso) {
      booked.add(apt.timeSlot);
    }
  }
  // Baseline realistic clinic reservations based on doctor + date hash
  const hash = (doctorId + dateIso)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const presetSlots = ['10:00 ص', '12:30 م', '03:30 م', '06:30 م'];
  booked.add(presetSlots[hash % presetSlots.length]);
  booked.add(presetSlots[(hash + 2) % presetSlots.length]);
  return booked;
}

export function loadBrushingHistory(): Record<string, DailyBrushingEntry> {
  try {
    const raw = localStorage.getItem(BRUSHING_KEY);
    if (!raw) {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const twoDaysAgo = new Date(today);
      twoDaysAgo.setDate(today.getDate() - 2);
      const initial: Record<string, DailyBrushingEntry> = {
        [toLocalDateIso(twoDaysAgo)]: {
          dateIso: toLocalDateIso(twoDaysAgo),
          morning: true,
          night: true,
        },
        [toLocalDateIso(yesterday)]: {
          dateIso: toLocalDateIso(yesterday),
          morning: true,
          night: true,
        },
        [toLocalDateIso(today)]: {
          dateIso: toLocalDateIso(today),
          morning: true,
          night: false,
        },
      };
      localStorage.setItem(BRUSHING_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveBrushingHistory(history: Record<string, DailyBrushingEntry>): void {
  try {
    localStorage.setItem(BRUSHING_KEY, JSON.stringify(history));
  } catch {
    // ignore storage quota errors gracefully
  }
}
