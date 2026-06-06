import React, { useMemo, useState } from 'react';
import { POPULAR_MENUS } from '../data/restaurants';
import './MenuPicker.css';

interface Props {
  selectedMenu: string | null;
  onSelect: (menu: string) => void;
  allMenus: string[];
}

const MenuPicker: React.FC<Props> = ({ selectedMenu, onSelect, allMenus }) => {
  const [query, setQuery] = useState(selectedMenu ?? '');

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...POPULAR_MENUS].slice(0, 12);
    return allMenus.filter((m) => m.toLowerCase().includes(q)).slice(0, 16);
  }, [query, allMenus]);

  const pickRandom = () => {
    const pool = POPULAR_MENUS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setQuery(pick);
    onSelect(pick);
  };

  return (
    <div className="menu-picker">
      <div className="menu-search-row">
        <input
          className="menu-search"
          type="search"
          placeholder="메뉴 검색 (예: 김치찌개, 라멘)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) onSelect(query.trim());
          }}
        />
        <button type="button" className="random-btn" onClick={pickRandom} aria-label="랜덤 메뉴">
          🎲
        </button>
      </div>

      <div className="menu-grid">
        {suggestions.map((menu) => (
          <button
            key={menu}
            type="button"
            className={`menu-chip ${selectedMenu === menu ? 'selected' : ''}`}
            onClick={() => {
              setQuery(menu);
              onSelect(menu);
            }}
          >
            {menu}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MenuPicker;
