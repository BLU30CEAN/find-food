import { DaySchedule } from '../types/food';

const WEEKDAY = [1, 2, 3, 4, 5];
const WEEKEND = [0, 6];
const EVERYDAY = [0, 1, 2, 3, 4, 5, 6];

export function estimateSchedulesFromCategory(
  groupCode: string,
  categoryName: string
): DaySchedule[] {
  const cat = categoryName.toLowerCase();

  if (groupCode === 'CE7' || cat.includes('카페') || cat.includes('커피')) {
    return [{ days: EVERYDAY, open: '08:00', close: '21:00' }];
  }

  if (cat.includes('술') || cat.includes('호프') || cat.includes('바')) {
    return [{ days: EVERYDAY, open: '17:00', close: '02:00' }];
  }

  if (cat.includes('치킨') || cat.includes('피자') || cat.includes('햄버거')) {
    return [{ days: EVERYDAY, open: '11:00', close: '24:00' }];
  }

  if (cat.includes('분식') || cat.includes('김밥')) {
    return [{ days: EVERYDAY, open: '09:00', close: '22:00' }];
  }

  return [
    { days: WEEKDAY, open: '11:00', close: '22:00', breakTime: { open: '15:00', close: '17:00' } },
    { days: WEEKEND, open: '11:00', close: '23:00' },
  ];
}
