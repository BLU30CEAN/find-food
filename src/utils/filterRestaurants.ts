import { restaurants } from '../data/restaurants';
import { FilterState, Restaurant } from '../types/food';
import { isOpenNow } from './businessHours';

export function filterRestaurants(
  menu: string | null,
  filters: FilterState,
  now = new Date()
): Restaurant[] {
  let result = [...restaurants];

  if (menu) {
    const q = menu.trim().toLowerCase();
    result = result.filter((r) =>
      r.menus.some((m) => m.toLowerCase().includes(q) || q.includes(m.toLowerCase()))
    );
  }

  if (filters.region && filters.region !== '전체') {
    result = result.filter((r) => r.region === filters.region);
  }

  if (filters.categories.length > 0) {
    result = result.filter((r) =>
      filters.categories.some((c) => r.categories.includes(c))
    );
  }

  if (filters.openOnly) {
    result = result.filter((r) => isOpenNow(r.schedules, now));
  }

  if (filters.noQueueOnly) {
    result = result.filter((r) => r.queueLevel === 'none');
  }

  return result.sort((a, b) => b.rating - a.rating);
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
