export type TabId = 'home' | 'services' | 'doctors' | 'book' | 'appointments';

export interface DentalService {
  id: string;
  name: string;
  priceIqd: number;
  durationMin: number;
  description: string;
  imageUrl: string;
  recommendedSpecialty: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  bio: string;
  imageUrl: string;
  availableDays: string;
}

export interface Appointment {
  id: string;
  bookingCode: string;
  serviceId: string;
  serviceName: string;
  priceIqd: number;
  doctorId: string;
  doctorName: string;
  dateIso: string; // YYYY-MM-DD
  dateLabel: string;
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  createdAt: string;
  isDemoSeed?: boolean;
}

export interface DailyBrushingEntry {
  dateIso: string; // YYYY-MM-DD
  morning: boolean;
  night: boolean;
}

export interface PatientReview {
  id: string;
  patientName: string;
  serviceLabel: string;
  rating: number;
  quote: string;
  imageUrl: string;
  visitDate: string;
}

export interface JourneyStep {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  detail: string;
  progressPercent: number;
  durationLabel: string;
  imageUrl: string;
}
