import React, { useCallback, useEffect, useState } from 'react';
import { Restaurant } from '../types/food';
import { useSwipe } from '../hooks/useSwipe';
import RestaurantCard from './RestaurantCard';
import './SwipeDeck.css';

interface Props {
  restaurants: Restaurant[];
  selectedMenu: string | null;
  onEmpty: () => void;
}

const SwipeDeck: React.FC<Props> = ({ restaurants, selectedMenu, onEmpty }) => {
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<Restaurant[]>([]);

  useEffect(() => {
    setIndex(0);
    setLiked([]);
  }, [restaurants]);

  const goNext = useCallback(() => {
    setIndex((prev) => {
      const next = prev + 1;
      if (next >= restaurants.length) {
        onEmpty();
        return prev;
      }
      return next;
    });
  }, [restaurants.length, onEmpty]);

  const goPrev = useCallback(() => {
    setIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const likeCurrent = useCallback(() => {
    const current = restaurants[index];
    if (current) setLiked((prev) => [...prev, current]);
    goNext();
  }, [restaurants, index, goNext]);

  const { swipeProps, style, offsetX } = useSwipe({
    onSwipeLeft: goNext,
    onSwipeRight: likeCurrent,
  });

  if (restaurants.length === 0) return null;

  const current = restaurants[index];
  const progress = `${index + 1} / ${restaurants.length}`;

  return (
    <div className="swipe-deck">
      <div className="swipe-progress">
        <span>{progress}</span>
        {liked.length > 0 && <span className="liked-count">❤️ {liked.length}</span>}
      </div>

      <div className="swipe-hints">
        {offsetX > 30 && <span className="hint like">가고싶다 👍</span>}
        {offsetX < -30 && <span className="hint skip">패스 👋</span>}
      </div>

      <div className="swipe-card-wrap" {...swipeProps}>
        <div className="swipe-card" style={style}>
          <RestaurantCard restaurant={current} selectedMenu={selectedMenu} />
        </div>
      </div>

      <div className="swipe-actions">
        <button type="button" className="action-btn skip" onClick={goNext} aria-label="패스">
          ✕
        </button>
        <button type="button" className="action-btn prev" onClick={goPrev} disabled={index === 0} aria-label="이전">
          ↑
        </button>
        <button type="button" className="action-btn like" onClick={likeCurrent} aria-label="가고싶다">
          ♥
        </button>
      </div>

      <p className="swipe-guide">← 패스 · 스와이프 · 가고싶다 →</p>

      {liked.length > 0 && (
        <div className="liked-list">
          <h3>찜한 곳</h3>
          {liked.map((r) => (
            <div key={r.id} className="liked-item">
              <span>{r.name}</span>
              <span className="liked-region">{r.region}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SwipeDeck;
