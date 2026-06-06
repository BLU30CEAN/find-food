import { REGION_COORDS } from '../data/regionCoords';
import { MealCategory, Restaurant } from '../types/food';
import { estimateSchedulesFromCategory } from '../utils/estimateHours';

export interface KakaoPlace {
  id: string;
  place_name: string;
  category_name: string;
  category_group_code: string;
  phone: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
  place_url: string;
  distance?: string;
}

interface KakaoKeywordResponse {
  documents: KakaoPlace[];
  meta: { is_end: boolean; pageable_count: number; total_count: number };
}

const API_BASE = process.env.REACT_APP_API_BASE || '';

function mapCategory(categoryName: string): MealCategory[] {
  const cats: MealCategory[] = [];
  const n = categoryName.toLowerCase();

  if (n.includes('한식') || n.includes('한정식') || n.includes('국밥') || n.includes('찌개')) cats.push('한식');
  if (n.includes('중식') || n.includes('중국')) cats.push('중식');
  if (n.includes('일식') || n.includes('일본') || n.includes('초밥') || n.includes('돈까스')) cats.push('일식');
  if (n.includes('양식') || n.includes('이탈') || n.includes('프랑스') || n.includes('스테이크')) cats.push('양식');
  if (n.includes('분식') || n.includes('떡볶이') || n.includes('김밥')) cats.push('분식');
  if (n.includes('치킨')) cats.push('치킨');
  if (n.includes('카페') || n.includes('커피')) cats.push('카페');
  if (n.includes('면') || n.includes('라면') || n.includes('국수') || n.includes('우동')) cats.push('면');
  if (n.includes('밥') || n.includes('덮밥') || n.includes('비빔')) cats.push('밥');
  if (n.includes('회') || n.includes('해산') || n.includes('횟집') || n.includes('조개')) cats.push('해산물');

  return cats.length > 0 ? cats : ['한식'];
}

export function kakaoPlaceToRestaurant(place: KakaoPlace, menu: string, region: string): Restaurant {
  const categories = mapCategory(place.category_name);
  const schedules = estimateSchedulesFromCategory(place.category_group_code, place.category_name);

  return {
    id: `kakao-${place.id}`,
    name: place.place_name,
    region,
    address: place.road_address_name || place.address_name,
    menus: [menu],
    categories,
    rating: 0,
    reviewCount: 0,
    queueLevel: 'low',
    schedules,
    priceRange: '₩₩',
    tags: [place.category_name.split(' > ').pop() || '음식점', '카카오맵'],
    mapQuery: place.place_name,
    source: 'kakao',
    hoursEstimated: true,
    placeUrl: place.place_url,
    phone: place.phone,
    distance: place.distance ? parseInt(place.distance, 10) : undefined,
    categoryName: place.category_name,
  };
}

async function fetchKeyword(params: Record<string, string>): Promise<KakaoPlace[]> {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${API_BASE}/api/kakao/local/keyword?${qs}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || err.error || `Kakao API ${res.status}`);
  }
  const data: KakaoKeywordResponse = await res.json();
  return data.documents;
}

export async function searchKakaoByMenu(
  menu: string,
  region: string,
  coords?: { lat: number; lng: number; radius: number }
): Promise<Restaurant[]> {
  const regionCoord = region !== '전체' ? REGION_COORDS[region] : null;
  const x = coords?.lng ?? regionCoord?.lng;
  const y = coords?.lat ?? regionCoord?.lat;
  const radius = String(coords?.radius ?? regionCoord?.radius ?? 2000);

  const query =
    region !== '전체' && regionCoord
      ? `${regionCoord.keyword} ${menu}`
      : menu;

  const places = await fetchKeyword({
    query,
    ...(x && y ? { x: String(x), y: String(y), radius, sort: 'distance' } : {}),
    size: '15',
  });

  return places
    .filter((p) => p.category_group_code === 'FD6' || p.category_group_code === 'CE7')
    .map((p) => kakaoPlaceToRestaurant(p, menu, region === '전체' ? '주변' : region));
}

export async function checkKakaoAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.kakao);
  } catch {
    return false;
  }
}
