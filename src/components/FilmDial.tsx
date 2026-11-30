import React from 'react';
import { FilmStock } from '../types/film';

interface FilmDialProps {
  stocks: FilmStock[];
  selectedId: string;
  onSelect: (stock: FilmStock) => void;
}

export const FilmDial: React.FC<FilmDialProps> = ({ stocks, selectedId, onSelect }) => {
  const activeStock = stocks.find((s) => s.id === selectedId) ?? stocks[0];

  return (
    <div className="film-dial-wrap">
      <div className="film-dial-scroll" role="listbox" aria-label="필름 스톡 선택">
        {stocks.map((stock) => {
          const isSelected = stock.id === selectedId;
          return (
            <button
              key={stock.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`film-canister ${isSelected ? 'selected' : ''}`}
              style={
                {
                  '--canister-accent': stock.accentColor,
                  background: stock.canisterBg,
                } as React.CSSProperties
              }
              onClick={() => onSelect(stock)}
            >
              <span className="canister-band" />
              <span className="canister-code">{stock.code}</span>
              <span className="canister-meta">
                <span>{stock.isCustom ? 'MY' : `ISO ${stock.iso}`}</span>
                <span>{stock.params.monochrome ? 'B&W' : '35mm'}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="stock-caption-bar">
        <span className="stock-caption-name">{activeStock.name}</span>
        <span>{activeStock.subtitle}</span>
      </div>
    </div>
  );
};
