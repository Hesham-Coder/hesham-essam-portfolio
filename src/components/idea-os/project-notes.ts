import type { Language } from "./copy";

export type PreviewDevice = "desktop" | "mobile";
type Note = Record<Language, { title: string; body: string }>;
type ScreenshotNote = Note & { position: Record<PreviewDevice, [x: number, y: number]> };

export const screenshotNotes: Partial<Record<string, ScreenshotNote[]>> = {
  satt: [
    {
      position: { desktop: [10, 6], mobile: [35, 7] },
      en: { title: "Language switch", body: "Arabic and English have their own routes. Switching languages updates the content and the reading direction together." },
      ar: { title: "تبديل اللغة", body: "لكل لغة مسار خاص. عند التبديل بين العربية والإنجليزية يتغيّر المحتوى واتجاه القراءة معًا." },
    },
    {
      position: { desktop: [75, 63], mobile: [24, 55] },
      en: { title: "Scientific events", body: "The homepage links directly to scientific events. The team can manage event content in both languages through the administrative dashboard." },
      ar: { title: "الفعاليات العلمية", body: "الصفحة الرئيسية توصل الزائر مباشرةً إلى الفعاليات العلمية. والفريق يحدّث محتواها باللغتين من لوحة الإدارة." },
    },
  ],
  "cancer-center": [
    {
      position: { desktop: [88, 75], mobile: [84, 69] },
      en: { title: "Booking and contact", body: "Booking is visible in the opening section. On mobile, visitors can also reach booking, WhatsApp, and phone from the bottom bar." },
      ar: { title: "الحجز والتواصل", body: "زر الحجز ظاهر في مقدّمة الصفحة. وعلى الموبايل، يقدر الزائر يوصل للحجز وواتساب والاتصال من الشريط السفلي." },
    },
    {
      position: { desktop: [93, 64], mobile: [88, 56] },
      en: { title: "Clinic location", body: "The address is placed near the booking action, so visitors can check where the center is before deciding to get in touch." },
      ar: { title: "عنوان المركز", body: "العنوان موجود بجوار مسار الحجز، عشان الزائر يعرف مكان المركز قبل ما يقرر يتواصل." },
    },
  ],
  "caper-egypt": [
    {
      position: { desktop: [22, 15], mobile: [32, 5] },
      en: { title: "One public entry point", body: "The homepage has one compact menu. Behind the shared domain, separate routes connect the public CMS and the participant survey service." },
      ar: { title: "مدخل موحّد للموقع", body: "الصفحة الرئيسية فيها قائمة واحدة واضحة. وخلف النطاق نفسه، مسارات منفصلة بتوصل لنظام إدارة المحتوى وخدمة استبيانات المشاركين." },
    },
    {
      position: { desktop: [89, 56], mobile: [82, 46] },
      en: { title: "Booking comes first", body: "The primary button opens the screening booking page. Early-detection reading and contact stay visible as second options." },
      ar: { title: "الحجز أول خطوة", body: "الزر الأساسي يفتح صفحة حجز الفحص، ومحتوى الكشف المبكر والتواصل يفضلوا ظاهرين كخيارات تانية." },
    },
  ],
};

export const careLinkNotes: Note[] = [
  {
    en: { title: "Role-specific views", body: "Patients, doctors, and administrators get separate views for their part of the appointment workflow." },
    ar: { title: "واجهات حسب الدور", body: "لكل من المريض والطبيب ومسؤول النظام واجهة مستقلة تناسب دوره في إدارة المواعيد." },
  },
  {
    en: { title: "Access rules in PostgreSQL", body: "Row-level security enforces which records each role can read and change inside the database." },
    ar: { title: "الصلاحيات داخل قاعدة البيانات", body: "سياسات الحماية على مستوى الصفوف تحدّد السجلات اللي يقدر كل دور يقرأها أو يعدّلها داخل PostgreSQL." },
  },
  {
    en: { title: "One booking per time slot", body: "A unique database index prevents a second active booking for the same doctor and time slot." },
    ar: { title: "حجز واحد لكل موعد", body: "فهرس فريد في قاعدة البيانات يمنع وجود حجزين نشطين لنفس الطبيب في نفس الموعد." },
  },
];
