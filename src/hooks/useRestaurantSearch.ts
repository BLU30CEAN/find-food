import { useCallback, useEffect, useRef, useState } from 'react';
import { filterRestaurants, shuffle } from '../utils/filterRestaurants';
import { isOpenNow } from '../utils/businessHours';
import { checkKakaoAvailable, searchKakaoByMenu } from '../services/kakaoLocal';
import { FilterState, Restaurant } from '../types/food';
import { GeoPosition } from './useGeolocation';

function dedupe(restaurants: Restaurant[]): Restaurant[] {
  const seen = new Set<string>();
  return restaurants.filter((r) => {
    const key = r.name.replace(/\s/g, '').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function applyClientFilters(
  list: Restaurant[],
  filters: FilterState,
  now = new Date()
): Restaurant[] {
  let result = [...list];

  if (filters.categories.length > 0) {
    result = result.filter((r) =>
      filters.categories.some((c) => r.categories.includes(c))
    );
  }

  if (filters.openOnly) {
    result = result.filter((r) => isOpenNow(r.schedules, now));
  }

  if (filters.noQueueOnly) {
    result = result.filter((r) => r.source !== 'kakao' && r.queueLevel === 'none');
  }

  return result.sort((a, b) => {
    if (a.source === 'local' && b.source === 'kakao') return -1;
    if (a.source === 'kakao' && b.source === 'local') return 1;
    if (a.distance != null && b.distance != null) return a.distance - b.distance;
    return (b.rating || 0) - (a.rating || 0);
  });
}

export function useRestaurantSearch(
  menu: string | null,
  filters: FilterState,
  geo: GeoPosition | null
) {
  const [results, setResults] = useState<Restaurant[]>([]);
  const [deck, setDeck] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kakaoReady, setKakaoReady] = useState(false);
  const abortRef = useRef(0);

  useEffect(() => {
    checkKakaoAvailable().then(setKakaoReady);
  }, []);

  const search = useCallback(async () => {
    if (!menu) {
      setResults([]);
      setDeck([]);
      return;
    }

    const id = ++abortRef.current;
    setLoading(true);
    setError(null);

    try {
      const local = filters.useNearby ? [] : filterRestaurants(menu, filters);
      let kakao: Restaurant[] = [];

      if (kakaoReady) {
        const coords = filters.useNearby && geo
          ? { lat: geo.lat, lng: geo.lng, radius: 1500 }
          : undefined;

        if (!filters.useNearby || coords) {
          try {
            kakao = await searchKakaoByMenu(menu, filters.region, coords);
          } catch (e) {
            if (local.length === 0) throw e;
          }
        }
      } else if (filters.useNearby) {
        throw new Error('내 주변 검색은 카카오 API 키가 필요합니다');
      }

      if (id !== abortRef.current) return;

      const merged = applyClientFilters(dedupe([...local, ...kakao]), filters);
      setResults(merged);
      setDeck(shuffle(merged));
    } catch (e) {
      if (id !== abortRef.current) return;
      setError(e instanceof Error ? e.message : '검색 실패');
      const fallback = filterRestaurants(menu, filters);
      setResults(fallback);
      setDeck(shuffle(fallback));
    } finally {
      if (id === abortRef.current) setLoading(false);
    }
  }, [menu, filters, geo, kakaoReady]);

  useEffect(() => {
    search();
  }, [search]);

  return { results, deck, loading, error, kakaoReady, refresh: search };
}
