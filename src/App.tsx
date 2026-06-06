import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import FilterBar from './components/FilterBar';
import MenuPicker from './components/MenuPicker';
import RestaurantCard from './components/RestaurantCard';
import SwipeDeck from './components/SwipeDeck';
import { getAllMenus } from './data/restaurants';
import { useGeolocation } from './hooks/useGeolocation';
import { useRestaurantSearch } from './hooks/useRestaurantSearch';
import { FilterState, ViewMode } from './types/food';

const DEFAULT_FILTERS: FilterState = {
  region: '전체',
  categories: [],
  openOnly: true,
  noQueueOnly: false,
  useNearby: false,
};

function formatNow(): string {
  const now = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${days[now.getDay()]}요일 ${h}:${m}`;
}

const App: React.FC = () => {
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('swipe');
  const [showFilters, setShowFilters] = useState(false);
  const [nowLabel, setNowLabel] = useState(formatNow());

  const { position, error: geoError, loading: geoLoading, request: requestGeo } =
    useGeolocation();

  const { results, deck, loading, error, kakaoReady } = useRestaurantSearch(
    selectedMenu,
    filters,
    position
  );

  const allMenus = useMemo(() => getAllMenus(), []);

  useEffect(() => {
    const timer = setInterval(() => setNowLabel(formatNow()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <h1 className="title">오늘 뭐먹지</h1>
          <span className="time-badge">{nowLabel}</span>
        </div>
        <p className="subtitle">메뉴 먼저 고르고, 지금 갈 만한 곳 찾기</p>
      </header>

      <main className="main">
        <section className="section">
          <div className="section-header">
            <h2>1. 메뉴 선택</h2>
          </div>
          <MenuPicker
            selectedMenu={selectedMenu}
            onSelect={setSelectedMenu}
            allMenus={allMenus}
          />
        </section>

        <section className="section">
          <button
            type="button"
            className="filter-toggle"
            onClick={() => setShowFilters((v) => !v)}
          >
            <span>2. 필터 {showFilters ? '▲' : '▼'}</span>
            <span className="filter-summary">
              {filters.useNearby ? '내 주변' : filters.region !== '전체' && filters.region}
              {filters.openOnly && ' · 영업중'}
              {filters.noQueueOnly && ' · 줄없음'}
              {filters.categories.length > 0 && ` · ${filters.categories.join(',')}`}
            </span>
          </button>
          {showFilters && (
            <FilterBar
              filters={filters}
              onChange={setFilters}
              kakaoReady={kakaoReady}
              geoLoading={geoLoading}
              geoError={geoError}
              onRequestGeo={requestGeo}
            />
          )}
        </section>

        {selectedMenu && (
          <section className="section results-section">
            <div className="results-header">
              <div>
                <h2>
                  <span className="menu-highlight">{selectedMenu}</span> 맛집
                </h2>
                <p className="result-count">
                  {loading ? '검색 중...' : `${results.length}곳 발견`}
                </p>
                {error && <p className="search-error">{error} (로컬 데이터 사용)</p>}
              </div>
              <div className="view-toggle">
                <button
                  type="button"
                  className={viewMode === 'swipe' ? 'active' : ''}
                  onClick={() => setViewMode('swipe')}
                >
                  스와이프
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                >
                  리스트
                </button>
              </div>
            </div>

            {loading ? (
              <div className="loading-state">
                <div className="spinner" />
                <p>맛집 검색 중...</p>
              </div>
            ) : results.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🤔</span>
                <p>조건에 맞는 가게가 없어요</p>
                <p className="empty-hint">필터를 풀거나 다른 메뉴를 선택해보세요</p>
              </div>
            ) : viewMode === 'swipe' ? (
              <SwipeDeck
                restaurants={deck.length > 0 ? deck : results}
                selectedMenu={selectedMenu}
                onEmpty={() => {}}
              />
            ) : (
              <div className="list-view">
                {results.map((r) => (
                  <RestaurantCard
                    key={r.id}
                    restaurant={r}
                    selectedMenu={selectedMenu}
                    compact
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {!selectedMenu && (
          <div className="cta-hint">
            <p>👆 메뉴를 선택하면 바로 맛집을 추천해드려요</p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          React · TypeScript
          {kakaoReady && ' · Kakao Local API'}
          {' · Geolocation API'}
        </p>
      </footer>
    </div>
  );
};

export default App;
