export interface Age {
  years: number;
  months: number;
  days: number;
}

export interface BirthDateDetails {
  date: Date;
  age: Age | null;
}

export function formatDateDDMMYYYY(value: string | Date): string {
  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (match) {
      const [, yearText, monthText, dayText] = match;
      date = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
      if (
        date.getFullYear() !== Number(yearText) ||
        date.getMonth() !== Number(monthText) - 1 ||
        date.getDate() !== Number(dayText)
      ) {
        return '—';
      }
    } else {
      date = new Date(value);
    }
  }

  if (Number.isNaN(date.getTime())) return '—';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${date.getFullYear()}`;
}

export function parseDateDDMMYYYY(value: string): string | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return null;

  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return `${yearText}-${monthText}-${dayText}`;
}

function getCalendarDayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function addMonthsClamped(date: Date, months: number): Date {
  const totalMonths = date.getFullYear() * 12 + date.getMonth() + months;
  const year = Math.floor(totalMonths / 12);
  const month = totalMonths % 12;
  const day = Math.min(date.getDate(), new Date(year, month + 1, 0).getDate());
  return new Date(year, month, day);
}

export function getBirthDateDetails(value?: string, now = new Date()): BirthDateDetails | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const date = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
  if (
    date.getFullYear() !== Number(yearText) ||
    date.getMonth() !== Number(monthText) - 1 ||
    date.getDate() !== Number(dayText)
  ) {
    return null;
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date > today) return { date, age: null };

  let totalMonths =
    (today.getFullYear() - date.getFullYear()) * 12 +
    today.getMonth() -
    date.getMonth();
  let monthAnchor = addMonthsClamped(date, totalMonths);

  if (monthAnchor > today) {
    totalMonths -= 1;
    monthAnchor = addMonthsClamped(date, totalMonths);
  }

  return {
    date,
    age: {
      years: Math.floor(totalMonths / 12),
      months: totalMonths % 12,
      days: Math.floor((getCalendarDayNumber(today) - getCalendarDayNumber(monthAnchor)) / 86400000),
    },
  };
}

export function formatAge(age: Age): string {
  const years = `${age.years} ${age.years === 1 ? 'year' : 'years'}`;
  const months = `${age.months} ${age.months === 1 ? 'month' : 'months'}`;
  const days = `${age.days} ${age.days === 1 ? 'day' : 'days'}`;
  return `${years}, ${months}, ${days}`;
}
