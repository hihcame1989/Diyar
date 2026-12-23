import React from 'react';
import { Heart } from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';
import { PropertyCard } from './PropertyCard';

export const FavoritesView: React.FC = () => {
  const { properties, favorites, toggleFavorite, openProperty, setRoute } = useRise();
  const { t } = usePrefs();
  const saved = properties.filter((p) => favorites.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-6">
      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-text)] mb-1">{t.shortlist}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {t.savedEstates}
          </h1>
        </div>
        <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
          {saved.length} {t.savedCount}
        </span>
      </div>

      {saved.length === 0 ? (
        <div className="py-24 px-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <Heart className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{t.emptyFavoritesTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto">
            {t.emptyFavoritesBody}
          </p>
          <button
            type="button"
            onClick={() => setRoute('search')}
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
          >
            {t.exploreEstates}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {saved.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              isFavorite
              onToggleFavorite={toggleFavorite}
              onOpen={openProperty}
            />
          ))}
        </div>
      )}
    </div>
  );
};
