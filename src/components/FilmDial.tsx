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
      <div className="film-bay-track" role="listbox" aria-label="필름 스톡 선택">
        {stocks.map((stock) => {
          const isSelected = stock.id === selectedId;
          return (
            <button
              key={stock.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`film-cartridge ${isSelected ? 'selected' : ''}`}
              style={
                {
                  '--canister-accent': stock.accentColor,
                } as React.CSSProperties
              }
              onClick={() => onSelect(stock)}
            >
              <span className="cartridge-spool" />
              <span className="cartridge-body">
                <span className="cartridge-stripe" />
                <span className="cartridge-code">{stock.code}</span>
                <span className="cartridge-iso">
                  {stock.isCustom ? 'CUSTOM' : `ISO ${stock.iso}`}
                </span>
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
