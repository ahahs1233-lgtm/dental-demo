import { DentalService, Doctor, JourneyStep, PatientReview } from '../types/clinic';

export const pexelsUrl = (id: string) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const HERO_FALLBACK_IMAGE = pexelsUrl('12427085');

export const SERVICES: DentalService[] = [
  {
    id: 'checkup-clean',
    name: 'فحص وتنظيف',
    priceIqd: 15000,
    durationMin: 30,
    description: 'فحص شامل للأسنان واللثة مع إزالة الجير والتصبغات بتقنية الموجات اللطيفة وتلميع المينا.',
    imageUrl: pexelsUrl('5622021'),
    recommendedSpecialty: 'طب الأسنان العام',
  },
  {
    id: 'cosmetic-filling',
    name: 'حشوة تجميلية',
    priceIqd: 25000,
    durationMin: 40,
    description: 'حشوة ضوئية مطابقة تماماً للون السن الطبيعي ترمم التسوس وتحافظ على مظهر الابتسامة.',
    imageUrl: pexelsUrl('5622234'),
    recommendedSpecialty: 'طب الأسنان العام',
  },
  {
    id: 'whitening',
    name: 'تبييض الأسنان',
    priceIqd: 120000,
    durationMin: 50,
    description: 'تبييض احترافي آمن بالليزر البارد يفتح لون الأسنان عدة درجات خلال جلسة واحدة بدون حساسية.',
    imageUrl: pexelsUrl('5622241'),
    recommendedSpecialty: 'طب الأسنان العام',
  },
  {
    id: 'root-canal',
    name: 'علاج عصب',
    priceIqd: 60000,
    durationMin: 60,
    description: 'علاج جذور دقيق بدون ألم باستخدام أحدث أجهزة قياس القنوات والتخدير الموضعي المريح.',
    imageUrl: pexelsUrl('4269368'),
    recommendedSpecialty: 'طب الأسنان العام',
  },
  {
    id: 'orthodontics',
    name: 'تقويم الأسنان',
    priceIqd: 800000,
    durationMin: 45,
    description: 'تصحيح اصطفاف الأسنان والفكين بخيارات تقويم معدني أو شفاف مع متابعة شهرية دقيقة.',
    imageUrl: pexelsUrl('4269498'),
    recommendedSpecialty: 'التقويم',
  },
  {
    id: 'implant',
    name: 'زراعة سن',
    priceIqd: 350000,
    durationMin: 60,
    description: 'زراعة تيتانيوم ألمانية عالية الجودة لتعويض الأسنان المفقودة بثبات وجمال يدومان طويلاً.',
    imageUrl: pexelsUrl('4270379'),
    recommendedSpecialty: 'الزراعة',
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-sara',
    name: 'د. سارة المنصور',
    specialty: 'طب الأسنان العام',
    experienceYears: 9,
    rating: 4.9,
    reviewCount: 312,
    bio: 'متخصصة في طب الأسنان التجميلي والترميمي وتبييض الأسنان بلمسة هادئة خالية من التوتر.',
    imageUrl: pexelsUrl('3881423'),
    availableDays: 'السبت – الخميس',
  },
  {
    id: 'dr-omar',
    name: 'د. عمر الكبيسي',
    specialty: 'التقويم',
    experienceYears: 12,
    rating: 4.9,
    reviewCount: 248,
    bio: 'استشاري تقويم الأسنان والفكين والتقويم الشفاف الرقمي بخطط علاجية مخصصة لكل عمر.',
    imageUrl: pexelsUrl('3952124'),
    availableDays: 'الأحد – الخميس',
  },
  {
    id: 'dr-zaid',
    name: 'د. زيد الربيعي',
    specialty: 'الزراعة',
    experienceYears: 11,
    rating: 5.0,
    reviewCount: 194,
    bio: 'خبير زراعة الأسنان الموجهة رقمياً وجراحة الفم الدقيقة بأعلى معايير التعقيم والراحة.',
    imageUrl: pexelsUrl('30874038'),
    availableDays: 'السبت – الأربعاء',
  },
  {
    id: 'dr-noor',
    name: 'د. نور الهدى علي',
    specialty: 'أطفال',
    experienceYears: 8,
    rating: 4.8,
    reviewCount: 276,
    bio: 'طبيبة أسنان أطفال تصنع تجربة زيارة لطيفة ومحببة للصغار مع حماية وقائية متكاملة.',
    imageUrl: pexelsUrl('5355837'),
    availableDays: 'السبت – الخميس',
  },
];

export const BEFORE_AFTER_IMAGES = {
  before: pexelsUrl('5355896'),
  after: pexelsUrl('7803051'),
};

export const REVIEWS: PatientReview[] = [
  {
    id: 'rev-1',
    patientName: 'مريم العبيدي',
    serviceLabel: 'تبييض الأسنان',
    rating: 5.0,
    quote: 'أهدأ عيادة زرتها في حياتي! لم أشعر بأي ألم خلال جلسة التبييض والنتيجة طبيعية جداً.',
    imageUrl: pexelsUrl('3986775'),
    visitDate: 'قبل أسبوع',
  },
  {
    id: 'rev-2',
    patientName: 'حيدر الجبوري',
    serviceLabel: 'زراعة سن',
    rating: 5.0,
    quote: 'دقة د. زيد والتزامهم بالمواعيد جعلت تجربة الزراعة سهلة ومريحة من اليوم الأول.',
    imageUrl: pexelsUrl('7298633'),
    visitDate: 'قبل أسبوعين',
  },
  {
    id: 'rev-3',
    patientName: 'زينب الشمري',
    serviceLabel: 'طب أسنان الأطفال',
    rating: 4.9,
    quote: 'ابني كان يخاف من طبيب الأسنان، لكن مع د. نور أصبح ينتظر موعده بابتسامة.',
    imageUrl: pexelsUrl('6182764'),
    visitDate: 'قبل ٣ أسابيع',
  },
  {
    id: 'rev-4',
    patientName: 'مصطفى الدليمي',
    serviceLabel: 'تقويم الأسنان',
    rating: 4.9,
    quote: 'الحجز الإلكتروني سريع، والعيادة نظيفة ومرتبة، والمتابعة الشهرية مع د. عمر ممتازة.',
    imageUrl: pexelsUrl('16094688'),
    visitDate: 'قبل شهر',
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'step-1',
    stepNumber: 1,
    title: 'استشارة رقمية هادئة',
    subtitle: 'تشخيص دقيق بالأشعة ثلاثية الأبعاد',
    detail: 'نستمع لاحتياجاتك ونفحص أسنانك بلطف مع عرض واضح للصور والخيارات المتاحة.',
    progressPercent: 35,
    durationLabel: '١٥ دقيقة',
    imageUrl: pexelsUrl('7090366'),
  },
  {
    id: 'step-2',
    stepNumber: 2,
    title: 'خطة علاج واضحة',
    subtitle: 'تسعير شفاف ووقت محدد مسبقاً',
    detail: 'تعرف كل خطوة وتكلفتها بالدينار العراقي قبل البدء، بدون أي مفاجآت أو تأخير.',
    progressPercent: 70,
    durationLabel: 'جلسة واحدة – ٤ جلسات',
    imageUrl: pexelsUrl('7298653'),
  },
  {
    id: 'step-3',
    stepNumber: 3,
    title: 'ابتسامة صحية تدوم',
    subtitle: 'رعاية وقائية ومتابعة مستمرة',
    detail: 'نحتفي بنتيجتك ونزودك بروتين عناية يومي مخصص للحفاظ على إشراقة ابتسامتك.',
    progressPercent: 100,
    durationLabel: 'متابعة مستمرة',
    imageUrl: pexelsUrl('8727478'),
  },
];

export const CLINIC_HIGHLIGHTS = [
  {
    id: 'hl-1',
    title: 'تعقيم فائق المعايير',
    description: 'أدوات مغلفة ومعقمة بالبخار المضغوط لكل مريض.',
    imageUrl: pexelsUrl('4269356'),
  },
  {
    id: 'hl-2',
    title: 'أجواء مريحة وهادئة',
    description: 'تصميم يبدد التوتر وإضاءة دافئة ترحب بك.',
    imageUrl: pexelsUrl('6627691'),
  },
  {
    id: 'hl-3',
    title: 'تخدير رقمي لطيف',
    description: 'تقنيات حديثة تضمن علاجاً مريحاً بلا ألم.',
    imageUrl: pexelsUrl('6502336'),
  },
];

export const WORKING_HOURS = [
  { day: 'السبت – الأربعاء', hours: '٩:٠٠ صباحاً – ٩:٠٠ مساءً', open: true },
  { day: 'الخميس', hours: '١٠:٠٠ صباحاً – ٦:٠٠ مساءً', open: true },
  { day: 'الجمعة', hours: 'عطلة أسبوعية (حالات طارئة فقط)', open: false },
];

export const TIME_SLOTS = [
  '10:00 ص',
  '11:00 ص',
  '12:30 م',
  '02:00 م',
  '03:30 م',
  '05:00 م',
  '06:30 م',
  '08:00 م',
];

export function formatIqd(amount: number): string {
  return `${amount.toLocaleString('en-US')} د.ع`;
}
