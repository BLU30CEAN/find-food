import { BusinessStatus, DaySchedule } from '../types/food';

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

function parseTime(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getTodaySchedule(schedules: DaySchedule[], day: number): DaySchedule | null {
  return schedules.find((s) => s.days.includes(day)) ?? null;
}

export function getBusinessStatus(schedules: DaySchedule[], now = new Date()): BusinessStatus {
  const day = now.getDay();
  const current = now.getHours() * 60 + now.getMinutes();
  const schedule = getTodaySchedule(schedules, day);

  if (!schedule) {
    const next = findNextOpenDay(schedules, day);
    return {
      status: 'day_off',
      label: '휴무',
      detail: next ? `${DAY_NAMES[next.day]} ${next.schedule.open} 오픈` : '오늘 영업 없음',
    };
  }

  const open = parseTime(schedule.open);
  const close = parseTime(schedule.close);
  const crossesMidnight = close < open;

  const isOpen = crossesMidnight
    ? current >= open || current < close
    : current >= open && current < close;

  if (schedule.breakTime) {
    const breakStart = parseTime(schedule.breakTime.open);
    const breakEnd = parseTime(schedule.breakTime.close);
    if (current >= breakStart && current < breakEnd) {
      return {
        status: 'break',
        label: '브레이크타임',
        detail: `${formatMinutes(breakEnd)} 재오픈`,
      };
    }
  }

  if (!isOpen) {
    if (current < open) {
      return {
        status: 'closed',
        label: '영업 전',
        detail: `${schedule.open} 오픈`,
      };
    }
    const next = findNextOpenDay(schedules, day);
    return {
      status: 'closed',
      label: '영업 종료',
      detail: next ? `${DAY_NAMES[next.day]} ${next.schedule.open} 오픈` : '내일 다시 확인',
    };
  }

  const minutesLeft = crossesMidnight
    ? current >= open
      ? 24 * 60 - current + close
      : close - current
    : close - current;

  if (minutesLeft <= 60) {
    return {
      status: 'closing_soon',
      label: '곧 마감',
      detail: `${schedule.close} 마감 · ${minutesLeft}분 남음`,
      minutesLeft,
    };
  }

  return {
    status: 'open',
    label: '영업 중',
    detail: `${schedule.open} ~ ${schedule.close}`,
    minutesLeft,
  };
}

function findNextOpenDay(
  schedules: DaySchedule[],
  fromDay: number
): { day: number; schedule: DaySchedule } | null {
  for (let i = 1; i <= 7; i++) {
    const day = (fromDay + i) % 7;
    const schedule = getTodaySchedule(schedules, day);
    if (schedule) return { day, schedule };
  }
  return null;
}

export function formatScheduleSummary(schedules: DaySchedule[]): string {
  const weekday = schedules.find((s) => s.days.includes(1));
  const weekend = schedules.find((s) => s.days.includes(0) || s.days.includes(6));

  if (!weekday) return '영업시간 문의';

  const base = `평일 ${weekday.open}~${weekday.close}`;
  if (!weekend || (weekend.open === weekday.open && weekend.close === weekday.close)) {
    return base;
  }
  return `${base} · 주말 ${weekend.open}~${weekend.close}`;
}

export function isOpenNow(schedules: DaySchedule[], now = new Date()): boolean {
  const { status } = getBusinessStatus(schedules, now);
  return status === 'open' || status === 'closing_soon';
}
