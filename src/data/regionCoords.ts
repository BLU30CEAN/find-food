export interface RegionCoord {
  lat: number;
  lng: number;
  radius: number;
  keyword: string;
}

export const REGION_COORDS: Record<string, RegionCoord> = {
  '강남/역삼': { lat: 37.4979, lng: 127.0276, radius: 2000, keyword: '역삼' },
  '홍대/합정': { lat: 37.5563, lng: 126.9237, radius: 2000, keyword: '홍대' },
  '성수/건대': { lat: 37.5445, lng: 127.0557, radius: 2000, keyword: '성수' },
  '잠실/송파': { lat: 37.5133, lng: 127.1001, radius: 2000, keyword: '잠실' },
  '명동/을지로': { lat: 37.5636, lng: 126.985, radius: 1500, keyword: '명동' },
  '이태원/용산': { lat: 37.5345, lng: 126.9946, radius: 2000, keyword: '이태원' },
  '판교/분당': { lat: 37.3948, lng: 127.1112, radius: 2500, keyword: '판교' },
};
