import React from 'react';
import { Restaurant } from '../types/food';
import { formatScheduleSummary, getBusinessStatus } from '../utils/businessHours';
import './RestaurantCard.css';

interface Props {
  restaurant: Restaurant;
  selectedMenu: string | null;
  compact?: boolean;
}

const STATUS_CLASS: Record<string, string> = {
  open: 'status-open',
  closing_soon: 'status-closing',
  break: 'status-break',
  closed: 'status-closed',
  day_off: 'status-closed',
};

function formatDistance(m?: number): string | null {
  if (m == null) return null;
  if (m < 1000) return `${m}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

const RestaurantCard: React.FC<Props> = ({ restaurant, selectedMenu, compact }) => {
  const biz = getBusinessStatus(restaurant.schedules);
  const isKakao = restaurant.source === 'kakao';
  const mapUrl =
    restaurant.placeUrl ||
    `https://map.naver.com/v5/search/${encodeURIComponent(restaurant.mapQuery)}`;
  const dist = formatDistance(restaurant.distance);

  return (
    <article className={`restaurant-card ${compact ? 'compact' : ''} ${isKakao ? 'kakao' : ''}`}>
      <div className="card-top">
        <div className="card-title-row">
          <h2 className="card-name">{restaurant.name}</h2>
          <span className={`status-badge ${STATUS_CLASS[biz.status]}`}>{biz.label}</span>
        </div>
        <p className="card-region">
          {restaurant.region}
          {dist && <span className="distance"> · {dist}</span>}
          {isKakao && <span className="source-tag">카카오맵</span>}
        </p>
      </div>

      {selectedMenu && (
        <div className="menu-match">
          <span className="menu-match-icon">🍽</span>
          <span>
            <strong>{selectedMenu}</strong>
            {isKakao ? ' 검색 매칭' : ' 메뉴 있음'}
          </span>
        </div>
      )}

      {restaurant.highlight && !compact && (
        <p className="card-highlight">{restaurant.highlight}</p>
      )}

      {restaurant.categoryName && isKakao && (
        <p className="card-category">{restaurant.categoryName}</p>
      )}

      <div className="card-meta">
        {!isKakao && restaurant.rating > 0 && (
          <>
            <span className="rating">★ {restaurant.rating}</span>
            <span className="reviews">({restaurant.reviewCount})</span>
          </>
        )}
        {!isKakao && <span className="price">{restaurant.priceRange}</span>}
        {!isKakao && restaurant.queueLevel === 'none' && (
          <span className="queue-badge">줄없음</span>
        )}
        {!isKakao && restaurant.queueLevel === 'low' && (
          <span className="queue-badge low">웨이팅적음</span>
        )}
        {restaurant.phone && <span className="phone">{restaurant.phone}</span>}
      </div>

      <div className="card-hours">
        <span className="hours-icon">🕐</span>
        <div>
          <p className="hours-detail">
            {biz.detail}
            {restaurant.hoursEstimated && (
              <span className="hours-estimated"> (추정)</span>
            )}
          </p>
          <p className="hours-summary">{formatScheduleSummary(restaurant.schedules)}</p>
        </div>
      </div>

      {!isKakao && (
        <div className="card-menus">
          {restaurant.menus.slice(0, compact ? 3 : 5).map((m) => (
            <span key={m} className={`menu-tag ${selectedMenu === m ? 'highlight' : ''}`}>
              {m}
            </span>
          ))}
        </div>
      )}

      <div className="card-tags">
        {restaurant.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>

      <p className="card-address">{restaurant.address}</p>

      <a className="map-link" href={mapUrl} target="_blank" rel="noopener noreferrer">
        {isKakao ? '카카오맵에서 보기 →' : '지도에서 보기 →'}
      </a>
    </article>
  );
};

export default RestaurantCard;
