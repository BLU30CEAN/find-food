export type MealCategory =
  | '한식'
  | '중식'
  | '일식'
  | '양식'
  | '분식'
  | '치킨'
  | '카페'
  | '면'
  | '밥'
  | '해산물';

export type QueueLevel = 'none' | 'low';

export type OpenStatus = 'open' | 'closing_soon' | 'break' | 'closed' | 'day_off';

export interface TimeRange {
  open: string;
  close: string;
}

export interface DaySchedule {
  /** 0=일, 1=월 ... 6=토 */
  days: number[];
  open: string;
  close: string;
  breakTime?: TimeRange;
}

export type DataSource = 'local' | 'kakao';

export interface Restaurant {
  id: string;
  name: string;
  region: string;
  address: string;
  menus: string[];
  categories: MealCategory[];
  rating: number;
  reviewCount: number;
  queueLevel: QueueLevel;
  schedules: DaySchedule[];
  priceRange: '₩' | '₩₩' | '₩₩₩';
  tags: string[];
  mapQuery: string;
  highlight?: string;
  source?: DataSource;
  hoursEstimated?: boolean;
  placeUrl?: string;
  phone?: string;
  distance?: number;
  categoryName?: string;
}

export interface BusinessStatus {
  status: OpenStatus;
  label: string;
  detail: string;
  minutesLeft?: number;
}

export type ViewMode = 'swipe' | 'list';

export interface FilterState {
  region: string;
  categories: MealCategory[];
  openOnly: boolean;
  noQueueOnly: boolean;
  useNearby: boolean;
}
