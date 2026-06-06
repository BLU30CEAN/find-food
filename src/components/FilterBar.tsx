import React from 'react';
import { MEAL_CATEGORIES, REGIONS } from '../data/restaurants';
import { FilterState, MealCategory } from '../types/food';
import './FilterBar.css';

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  kakaoReady?: boolean;
  geoLoading?: boolean;
  geoError?: string | null;
  onRequestGeo?: () => void;
}

const FilterBar: React.FC<Props> = ({
  filters,
  onChange,
  kakaoReady,
  geoLoading,
  geoError,
  onRequestGeo,
}) => {
  const toggleCategory = (cat: MealCategory) => {
    const exists = filters.categories.includes(cat);
    onChange({
      ...filters,
      categories: exists
        ? filters.categories.filter((c) => c !== cat)
        : [...filters.categories, cat],
    });
  };

  return (
    <div className="filter-bar">
      <div className="filter-row">
        <label className="filter-label" htmlFor="region-select">
          📍 지역
        </label>
        <select
          id="region-select"
          className="filter-select"
          value={filters.region}
          disabled={filters.useNearby}
          onChange={(e) => onChange({ ...filters, region: e.target.value })}
        >
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-toggles">
        <button
          type="button"
          className={`toggle-chip ${filters.openOnly ? 'active' : ''}`}
          onClick={() => onChange({ ...filters, openOnly: !filters.openOnly })}
        >
          🟢 영업중만
        </button>
        <button
          type="button"
          className={`toggle-chip ${filters.noQueueOnly ? 'active' : ''}`}
          onClick={() => onChange({ ...filters, noQueueOnly: !filters.noQueueOnly })}
        >
          ⚡ 줄없음
        </button>
        {kakaoReady && (
          <button
            type="button"
            className={`toggle-chip ${filters.useNearby ? 'active' : ''}`}
            onClick={() => {
              const next = !filters.useNearby;
              onChange({ ...filters, useNearby: next, region: next ? '전체' : filters.region });
              if (next) onRequestGeo?.();
            }}
            disabled={geoLoading}
          >
            {geoLoading ? '📍 위치 확인중' : '📍 내 주변'}
          </button>
        )}
      </div>
      {geoError && <p className="geo-error">{geoError}</p>}
      {kakaoReady && <p className="api-badge">Kakao Local API</p>}

      <div className="category-scroll">
        {MEAL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-chip ${filters.categories.includes(cat) ? 'active' : ''}`}
            onClick={() => toggleCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
};

export default FilterBar;
