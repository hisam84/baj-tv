const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

const BANGLA_WEEKDAYS = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const BENGALI_CALENDAR_MONTHS = [
  "বৈশাখ",
  "জ্যৈষ্ঠ",
  "আষাঢ়",
  "শ্রাবণ",
  "ভাদ্র",
  "আশ্বিন",
  "কার্তিক",
  "অগ্রহায়ণ",
  "পৌষ",
  "মাঘ",
  "ফাল্গুন",
  "চৈত্র",
];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

function getDhakaParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    year: Number(get("year")),
    month: Number(get("month")), // 1-12
    day: Number(get("day")),
    weekday: weekdayMap[get("weekday")] ?? 0,
    hour: Number(get("hour")) % 24,
    minute: Number(get("minute")),
  };
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Revised Bangladesh Bengali Calendar (Bangla Academy 2019 revision)
 * Pohela Boishakh = April 14.
 */
function getBengaliCalendarDate(date: Date) {
  const { year, month, day } = getDhakaParts(date);
  const startOfMonth: Array<{ m: number; d: number; len: number }> = [
    { m: 4, d: 14, len: 31 }, // Boishakh
    { m: 5, d: 15, len: 31 }, // Jyoishtho
    { m: 6, d: 15, len: 31 }, // Asharh
    { m: 7, d: 16, len: 31 }, // Srabon
    { m: 8, d: 16, len: 31 }, // Bhadro
    { m: 9, d: 16, len: 31 }, // Ashwin
    { m: 10, d: 17, len: 30 }, // Kartik
    { m: 11, d: 16, len: 30 }, // Agrahayan
    { m: 12, d: 16, len: 30 }, // Poush
    { m: 1, d: 15, len: 30 }, // Magh
    { m: 2, d: 14, len: isLeapYear(year) ? 30 : 29 }, // Falgun
    { m: 3, d: 15, len: 30 }, // Chaitra
  ];

  let bnYear = year - 593;
  if (month < 4 || (month === 4 && day < 14)) {
    bnYear -= 1;
  }

  const gUtc = Date.UTC(year, month - 1, day);
  let startYear = year;
  if (month < 4 || (month === 4 && day < 14)) {
    startYear = year - 1;
  }
  const boishakhUtc = Date.UTC(startYear, 3, 14);
  let diffDays = Math.floor((gUtc - boishakhUtc) / 86400000);

  let bnMonthIdx = 0;
  for (let i = 0; i < 12; i++) {
    const len =
      i === 10
        ? isLeapYear(startYear + 1)
          ? 30
          : 29
        : startOfMonth[i].len;
    if (diffDays < len) {
      bnMonthIdx = i;
      break;
    }
    diffDays -= len;
  }

  return {
    day: diffDays + 1,
    monthName: BENGALI_CALENDAR_MONTHS[bnMonthIdx],
    year: bnYear,
  };
}

export function formatHeaderDates(date: Date = new Date()): {
  banglaDate: string;
  englishDate: string;
  banglaGregorian: string;
} {
  const { year, month, day, weekday } = getDhakaParts(date);
  const bn = getBengaliCalendarDate(date);

  const banglaDate = `${BANGLA_WEEKDAYS[weekday]}, ${toBanglaDigits(bn.day)} ${bn.monthName} ${toBanglaDigits(bn.year)} বঙ্গাব্দ`;
  const banglaGregorian = `${toBanglaDigits(day)} ${BANGLA_MONTHS[month - 1]} ${toBanglaDigits(year)}`;
  const englishDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  return { banglaDate, englishDate, banglaGregorian };
}

export function formatBanglaDateTime(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const { year, month, day, hour, minute } = getDhakaParts(d);
  const period = hour < 12 ? "সকাল" : hour < 16 ? "দুপুর" : hour < 18 ? "বিকেল" : hour < 20 ? "সন্ধ্যা" : "রাত";
  const hr12 = hour % 12 === 0 ? 12 : hour % 12;
  const minStr = String(minute).padStart(2, "0");
  return `${toBanglaDigits(day)} ${BANGLA_MONTHS[month - 1]} ${toBanglaDigits(year)}, ${period} ${toBanglaDigits(hr12)}:${toBanglaDigits(minStr)}`;
}

export function formatBanglaDateShort(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const { year, month, day } = getDhakaParts(d);
  return `${toBanglaDigits(day)} ${BANGLA_MONTHS[month - 1]} ${toBanglaDigits(year)}`;
}

export function formatBanglaRelative(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return "এইমাত্র";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${toBanglaDigits(diffMin)} মিনিট আগে`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${toBanglaDigits(diffHr)} ঘণ্টা আগে`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${toBanglaDigits(diffDay)} দিন আগে`;
  return formatBanglaDateShort(d);
}

export function formatEnglishDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
