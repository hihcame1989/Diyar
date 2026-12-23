import React from 'react';
import { Heart, MapPin, Star } from 'lucide-react';
import {
  getCountryLabel,
  getPropertyTypeLabel,
  getWilayaLabel,
  usePrefs,
} from '../../context/PreferencesContext';
import {
  formatCentimesForCurrency,
  formatLocalPrice,
  getCountryMeta,
  inferCurrencyFromCountry,
} from '../../data/countries';
import { Property } from '../../types/rise';
import { SafeImage } from '../SafeImage';

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (id: string) => void;
  compact?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isFavorite,
  onToggleFavorite,
  onOpen,
  compact = false,
}) => {
  const { lang, t } = usePrefs();
  const countryMeta = getCountryMeta(property.country);
  const currency = property.currency || inferCurrencyFromCountry(property.country);
  const centimes =
    property.pricePeriod === 'sale'
      ? formatCentimesForCurrency(property.price, currency, lang)
      : '';
  const isVip = property.planId === 'premium' || property.serviceFee === 4000;
  const isBoost = property.planId === 'pro' || property.serviceFee === 2500;

  return (
    <article
      className={`group flex flex-col rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-card)] transition-all duration-200 hover:border-[var(--border-strong)] hover:-translate-y-0.5 ${
        compact ? 'w-[286px] sm:w-[314px] shrink-0' : 'w-full'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onOpen(property.id)}
          className="block w-full h-full cursor-pointer text-start"
          aria-label={property.title}
        >
          <SafeImage
            src={property.images[0]}
            alt={property.title}
            fallbackTitle={property.title}
            className="w-full h-full"
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />
        </button>

        {/* Quiet Country + Currency Marker on photo bottom-start */}
        <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-white drop-shadow pointer-events-none">
          <span aria-hidden="true">{countryMeta.flag}</span>
          <span>{getCountryLabel(property.country, lang)}</span>
          <span className="text-white/75">·</span>
          <span>{currency}</span>
        </span>

        {/* Save Favorite */}
        <button
          type="button"
          aria-label={isFavorite ? 'Remove favorite' : 'Save favorite'}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(property.id);
          }}
          className="absolute top-3 end-3 w-9 h-9 rounded-full flex items-center justify-center bg-[var(--bg-surface)]/92 backdrop-blur-sm border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
            aria-hidden="true"
          />
        </button>

        {(isVip || isBoost) && (
          <span
            className={`absolute top-3 start-3 px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wide text-white shadow-sm ${
              isVip ? 'bg-amber-600/95' : 'bg-[var(--accent)]/95'
            }`}
          >
            {isVip ? t.vipBadge : t.featuredBadge}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpen(property.id)}
        className="flex-1 flex flex-col text-start p-4 cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] mb-1.5">
          <span className="truncate">
            {getPropertyTypeLabel(property.propertyType, lang)} ·{' '}
            {property.listingCategory === 'sale' ? t.forSale : t.forRent}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-primary)] font-semibold shrink-0">
            <Star className="w-3.5 h-3.5 fill-[var(--amber-fill)] text-[var(--amber-fill)]" aria-hidden="true" />
            {property.ratingAvg > 0 ? property.ratingAvg.toFixed(1) : t.newRating}
          </span>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[var(--text-primary)] line-clamp-1">
          {property.title}
        </h3>

        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] truncate">
          <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span className="truncate">
            {getWilayaLabel(property.city, lang)}, {getCountryLabel(property.country, lang)}
          </span>
        </p>

        <div className="mt-3.5 pt-3 border-t border-[var(--border-subtle)] flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[15px] font-extrabold text-[var(--accent-text)] tabular-nums truncate">
              {formatLocalPrice(property.price, currency, property.pricePeriod, lang)}
            </span>
            {centimes ? (
              <span className="block text-[11px] font-medium text-[var(--text-muted)] tabular-nums truncate">
                {centimes}
              </span>
            ) : (
              <span className="block text-[11px] font-medium text-[var(--text-muted)] truncate">
                {countryMeta.currencySymbol} · {getCountryLabel(property.country, lang)}
              </span>
            )}
          </div>
          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums shrink-0">
            {property.propertyType === 'land'
              ? `${property.areaSqm.toLocaleString()} m²`
              : `${property.bedrooms} ${t.bedsShort} · ${property.areaSqm} m²`}
          </span>
        </div>
      </button>
    </article>
  );
};
