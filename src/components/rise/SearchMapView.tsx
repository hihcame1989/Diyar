import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Crosshair,
  Globe,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import {
  getAmenityLabel,
  getCountryLabel,
  getPropertyTypeLabel,
  getWilayaLabel,
  usePrefs,
} from '../../context/PreferencesContext';
import {
  formatCentimesForCurrency,
  formatCurrencyAmount,
  formatLocalPrice,
  getCountryMeta,
  getCurrencyDisplaySymbol,
  inferCurrencyFromCountry,
  WORLD_COUNTRIES,
  WORLD_MAP_CENTER,
  WORLD_MAP_ZOOM,
} from '../../data/countries';
import { AMENITIES, TOP_LOCATIONS } from '../../data/riseSeed';
import { ListingCategory, PropertyType, SearchFilters } from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { CountryPillStrip } from '../ui/PrefsControls';
import { LeafletMap } from './LeafletMap';
import { PropertyCard } from './PropertyCard';

const DEFAULT_MAX_BUDGET = 250_000_000;

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  type: 'all',
  category: 'all',
  city: 'all',
  minPrice: 0,
  maxPrice: DEFAULT_MAX_BUDGET,
  minBeds: 0,
  minBaths: 0,
  amenities: [],
  radiusKm: 0,
  sortBy: 'newest',
};

export const SearchMapView: React.FC = () => {
  const {
    properties,
    favorites,
    toggleFavorite,
    openProperty,
    searchHistory,
    pushSearchHistory,
    clearSearchHistory,
    initialSearchCity,
    initialSearchType,
    showToast,
  } = useRise();
  const { lang, t, selectedCountry, setSelectedCountry } = usePrefs();

  const [mode, setMode] = useState<'list' | 'map'>('map');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [queryInput, setQueryInput] = useState(
    initialSearchCity && initialSearchCity !== 'all' ? initialSearchCity : ''
  );
  const [filters, setFilters] = useState<SearchFilters>({
    ...DEFAULT_FILTERS,
    type: (initialSearchType as PropertyType | 'all') || 'all',
    city:
      TOP_LOCATIONS.some((l) => l.city.toLowerCase() === initialSearchCity.toLowerCase())
        ? initialSearchCity
        : 'all',
    query:
      initialSearchCity !== 'all' &&
      !TOP_LOCATIONS.some((l) => l.city.toLowerCase() === initialSearchCity.toLowerCase())
        ? initialSearchCity
        : '',
  });
  const [draftFilters, setDraftFilters] = useState<SearchFilters>(filters);
  const [draftCountry, setDraftCountry] = useState<string>(selectedCountry);
  const [pageSize, setPageSize] = useState(12);
  const [mapCenter, setMapCenter] = useState<[number, number]>(WORLD_MAP_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(WORLD_MAP_ZOOM);
  const [selectedMapPropId, setSelectedMapPropId] = useState<string | null>(null);

  const activeCountryMeta =
    selectedCountry === 'ALL' ? null : getCountryMeta(selectedCountry);

  const sliderMax = activeCountryMeta ? activeCountryMeta.maxBudget : DEFAULT_MAX_BUDGET;
  const sliderStep = activeCountryMeta ? activeCountryMeta.budgetStep : 500_000;

  useEffect(() => {
    if (initialSearchCity && initialSearchCity !== 'all') {
      const loc = TOP_LOCATIONS.find(
        (l) => l.city.toLowerCase() === initialSearchCity.toLowerCase()
      );
      if (loc) {
        setSelectedCountry(loc.countryCode);
        setFilters((prev) => ({ ...prev, city: loc.city, query: '', maxPrice: DEFAULT_MAX_BUDGET }));
        setQueryInput(loc.city);
        setMapCenter([loc.lat, loc.lng]);
        setMapZoom(11);
      } else {
        setFilters((prev) => ({ ...prev, query: initialSearchCity, city: 'all' }));
        setQueryInput(initialSearchCity);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSearchCity]);

  const handleCountryChange = (code: string) => {
    setSelectedMapPropId(null);
    setFilters((prev) => ({ ...prev, city: 'all', maxPrice: DEFAULT_MAX_BUDGET }));
    setDraftFilters((prev) => ({ ...prev, city: 'all', maxPrice: DEFAULT_MAX_BUDGET }));
    setQueryInput('');
    if (code === 'ALL') {
      setMapCenter(WORLD_MAP_CENTER);
      setMapZoom(WORLD_MAP_ZOOM);
    } else {
      const meta = getCountryMeta(code);
      setMapCenter(meta.center);
      setMapZoom(meta.zoom);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = queryInput.trim();
      const matchedLoc = TOP_LOCATIONS.find(
        (l) =>
          l.city.toLowerCase() === trimmed.toLowerCase() ||
          getWilayaLabel(l.city, 'ar') === trimmed
      );
      if (matchedLoc) {
        setSelectedCountry(matchedLoc.countryCode);
        setMapCenter([matchedLoc.lat, matchedLoc.lng]);
        setMapZoom(11);
      }
      setFilters((prev) => ({
        ...prev,
        query: matchedLoc ? '' : trimmed,
        city: matchedLoc ? matchedLoc.city : trimmed === '' ? 'all' : prev.city,
      }));
    }, 240);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput]);

  const filteredProperties = useMemo(() => {
    let out = properties.filter((p) => p.status === 'active');

    if (selectedCountry !== 'ALL') {
      out = out.filter((p) => getCountryMeta(p.country).code === selectedCountry);
    }
    if (filters.type !== 'all') out = out.filter((p) => p.propertyType === filters.type);
    if (filters.category !== 'all') out = out.filter((p) => p.listingCategory === filters.category);
    if (filters.city !== 'all') out = out.filter((p) => p.city === filters.city);
    if (filters.query) {
      const q = filters.query.toLowerCase();
      out = out.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q) ||
          getCountryLabel(p.country, lang).toLowerCase().includes(q) ||
          getWilayaLabel(p.city, 'ar').includes(filters.query) ||
          p.address.toLowerCase().includes(q)
      );
    }
    // Only apply numeric budget slider when a single country (single currency) is selected,
    // or when user adjusted below DEFAULT_MAX_BUDGET
    if (selectedCountry !== 'ALL' && filters.maxPrice < sliderMax) {
      out = out.filter((p) => p.price >= filters.minPrice && p.price <= filters.maxPrice);
    }
    if (filters.minBeds > 0) out = out.filter((p) => p.bedrooms >= filters.minBeds);
    if (filters.minBaths > 0) out = out.filter((p) => p.bathrooms >= filters.minBaths);
    if (filters.amenities.length > 0) {
      out = out.filter((p) => filters.amenities.every((a) => p.amenities.includes(a)));
    }

    if (filters.sortBy === 'price-asc') out = [...out].sort((a, b) => a.price - b.price);
    else if (filters.sortBy === 'price-desc') out = [...out].sort((a, b) => b.price - a.price);
    else if (filters.sortBy === 'rating') out = [...out].sort((a, b) => b.ratingAvg - a.ratingAvg);
    else out = [...out].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return out;
  }, [properties, filters, selectedCountry, sliderMax, lang]);

  const cityPills = useMemo(() => {
    if (selectedCountry === 'ALL') return TOP_LOCATIONS.slice(0, 8);
    return TOP_LOCATIONS.filter((l) => l.countryCode === selectedCountry);
  }, [selectedCountry]);

  const visibleSlice = filteredProperties.slice(0, pageSize);
  const selectedMapProp = filteredProperties.find((p) => p.id === selectedMapPropId) || null;

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setMapCenter([36.7538, 3.0588]);
      setMapZoom(10);
      showToast('Algiers');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapCenter([pos.coords.latitude, pos.coords.longitude]);
        setMapZoom(11);
        setMode('map');
      },
      () => {
        setMapCenter([36.7538, 3.0588]);
        setMapZoom(10);
        setMode('map');
      }
    );
  };

  const handleResetFilters = () => {
    setQueryInput('');
    setSelectedCountry('ALL');
    setFilters(DEFAULT_FILTERS);
    setDraftFilters(DEFAULT_FILTERS);
    setMapCenter(WORLD_MAP_CENTER);
    setMapZoom(WORLD_MAP_ZOOM);
  };

  const fitKey = `${selectedCountry}-${filters.city}-${filters.type}-${filters.category}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-text)] mb-1 inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {activeCountryMeta
                ? `${activeCountryMeta.flag} ${getCountryLabel(activeCountryMeta.code, lang)} · ${getCurrencyDisplaySymbol(activeCountryMeta.currency, lang)}`
                : `${t.worldLabel} · ${t.nativeCurrencyNote}`}
            </span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] tabular-nums">
            {t.foundPrefix ? `${t.foundPrefix} ` : ''}
            {filteredProperties.length}{' '}
            {filteredProperties.length === 1 ? t.foundSingular : t.foundPlural}
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('map')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'map'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.mapMode}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('list')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'list'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.listMode}</span>
          </button>
        </div>
      </div>

      {/* Prominent Global Country Switcher directly inside Search & Map */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-bold text-[var(--text-muted)]">
            {t.switchCountryHint}
          </span>
          <span className="text-[11px] font-bold text-[var(--accent-text)]">
            {t.mapCurrencyActive}:{' '}
            {activeCountryMeta
              ? `${activeCountryMeta.currency} (${getCurrencyDisplaySymbol(activeCountryMeta.currency, lang)})`
              : t.worldAll}
          </span>
        </div>
        <CountryPillStrip onChangeCountry={handleCountryChange} />
      </div>

      {/* Search Bar & Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (queryInput.trim()) pushSearchHistory(queryInput.trim());
          }}
          className="relative flex-1 min-w-[230px]"
        >
          <Search
            className="w-4 h-4 text-[var(--text-muted)] absolute start-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full h-12 ps-11 pe-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          {queryInput && (
            <button
              type="button"
              aria-label={t.clear}
              onClick={() => setQueryInput('')}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => {
            setDraftCountry(selectedCountry);
            setDraftFilters({ ...filters, maxPrice: Math.min(filters.maxPrice, sliderMax) });
            setSheetOpen(true);
          }}
          className="h-12 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t.filters}</span>
        </button>

        <button
          type="button"
          aria-label="Center map"
          onClick={handleLocateMe}
          className="h-12 w-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
        >
          <Crosshair className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
        </button>
      </div>

      {/* Recent Searches */}
      {searchHistory.length > 0 && !queryInput && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Clock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{t.recentSearches}</span>
          {searchHistory.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQueryInput(q)}
              className="font-medium underline decoration-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {getWilayaLabel(q, lang)}
            </button>
          ))}
          <button
            type="button"
            onClick={clearSearchHistory}
            className="ms-2 text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
          >
            {t.clear}
          </button>
        </div>
      )}

      {/* Results */}
      {filteredProperties.length === 0 ? (
        <div className="py-20 px-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">{t.noResultsTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto">{t.noResultsBody}</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : mode === 'list' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSlice.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                isFavorite={favorites.includes(prop.id)}
                onToggleFavorite={toggleFavorite}
                onOpen={openProperty}
              />
            ))}
          </div>

          {filteredProperties.length > pageSize && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setPageSize((s) => s + 12)}
                className="px-8 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer tabular-nums"
              >
                {t.loadMore} ({filteredProperties.length - pageSize} {t.remaining})
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {/* City quick jump & radius toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[var(--text-muted)] font-medium">{t.jumpToCity}</span>
              <button
                type="button"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, city: 'all' }));
                  if (activeCountryMeta) {
                    setMapCenter(activeCountryMeta.center);
                    setMapZoom(activeCountryMeta.zoom);
                  } else {
                    setMapCenter(WORLD_MAP_CENTER);
                    setMapZoom(WORLD_MAP_ZOOM);
                  }
                }}
                className={`px-3 py-1 rounded-full border font-semibold cursor-pointer transition-colors ${
                  filters.city === 'all'
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {t.allLabel}
              </button>
              {cityPills.slice(0, 7).map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setMapCenter([loc.lat, loc.lng]);
                    setMapZoom(11);
                    setFilters((prev) => ({ ...prev, city: loc.city }));
                  }}
                  className={`px-3 py-1 rounded-full border font-semibold cursor-pointer transition-colors ${
                    filters.city === loc.city
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {getWilayaLabel(loc.city, lang)}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-[var(--text-secondary)] font-medium">
              <span className="tabular-nums">
                {t.radiusLabel}: {filters.radiusKm || t.allLabel} km
              </span>
              <input
                type="range"
                min={0}
                max={25}
                step={5}
                value={filters.radiusKm}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, radiusKm: Number(e.target.value) }))
                }
                className="accent-[var(--accent)]"
              />
            </label>
          </div>

          {/* Interactive World Map */}
          <div className="relative">
            <LeafletMap
              properties={filteredProperties.slice(0, 60)}
              selectedId={selectedMapPropId}
              onSelectProperty={(id) => setSelectedMapPropId(id)}
              center={mapCenter}
              zoom={mapZoom}
              fitToPropertiesKey={fitKey}
              radiusKm={filters.radiusKm}
              className="h-[540px] w-full shadow-[var(--shadow-card)]"
            />

            {selectedMapProp && (() => {
              const currency = selectedMapProp.currency || inferCurrencyFromCountry(selectedMapProp.country);
              const meta = getCountryMeta(selectedMapProp.country);
              const centimes =
                selectedMapProp.pricePeriod === 'sale'
                  ? formatCentimesForCurrency(selectedMapProp.price, currency, lang)
                  : '';
              return (
                <div className="absolute bottom-4 start-4 end-4 sm:end-auto sm:w-[390px] z-[400] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex overflow-hidden shadow-[var(--shadow-float)]">
                  <SafeImage
                    src={selectedMapProp.images[0]}
                    alt={selectedMapProp.title}
                    className="w-32 shrink-0"
                  />
                  <div className="p-3.5 flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                          {selectedMapProp.title}
                        </h3>
                        <button
                          type="button"
                          aria-label="Close"
                          onClick={() => setSelectedMapPropId(null)}
                          className="text-[var(--text-muted)] cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                        {meta.flag} {getWilayaLabel(selectedMapProp.city, lang)},{' '}
                        {getCountryLabel(selectedMapProp.country, lang)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-sm font-extrabold text-[var(--accent-text)] tabular-nums truncate">
                          {formatLocalPrice(selectedMapProp.price, currency, selectedMapProp.pricePeriod, lang)}
                        </span>
                        {centimes && (
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            {centimes}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openProperty(selectedMapProp.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold cursor-pointer shrink-0"
                      >
                        {t.open}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Horizontal preview cards synced below map */}
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {filteredProperties.slice(0, 10).map((prop) => (
              <PropertyCard
                key={prop.id}
                compact
                property={prop}
                isFavorite={favorites.includes(prop.id)}
                onToggleFavorite={toggleFavorite}
                onOpen={openProperty}
              />
            ))}
          </div>
        </div>
      )}

      {/* Filter Sheet */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.refineSearch}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="animate-sheet-up rounded-t-3xl md:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-full max-w-xl max-h-[88vh] flex flex-col shadow-[var(--shadow-float)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{t.refineSearch}</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSheetOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] cursor-pointer text-[var(--text-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              {/* Property Type */}
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">{t.propertyType}</p>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'apartment', 'house', 'villa', 'land'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDraftFilters((d) => ({ ...d, type }))}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        draftFilters.type === type
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {type === 'all' ? t.allEstates : getPropertyTypeLabel(type, lang)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rent vs Sale */}
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">{t.listingCategory}</p>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'sale', 'rent'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setDraftFilters((d) => ({ ...d, category: c as ListingCategory | 'all' }))
                      }
                      className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        draftFilters.category === c
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {c === 'all' ? t.rentAndSale : c === 'sale' ? t.forSale : t.forRent}
                    </button>
                  ))}
                </div>
              </div>

              {/* Country / World Filter */}
              <div>
                <label htmlFor="flt-country" className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                  {t.filterCountry}
                </label>
                <select
                  id="flt-country"
                  value={draftCountry}
                  onChange={(e) => {
                    const nextCode = e.target.value;
                    setDraftCountry(nextCode);
                    const nextMeta = nextCode === 'ALL' ? null : getCountryMeta(nextCode);
                    setDraftFilters((d) => ({
                      ...d,
                      city: 'all',
                      maxPrice: nextMeta ? nextMeta.maxBudget : DEFAULT_MAX_BUDGET,
                    }));
                  }}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]"
                >
                  <option value="ALL">🌍 {t.allWorldCountries}</option>
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {getCountryLabel(c.code, lang)} ({getCurrencyDisplaySymbol(c.currency, lang)})
                    </option>
                  ))}
                </select>
              </div>

              {/* City / Wilaya (grouped worldwide when ALL selected) */}
              <div>
                <label htmlFor="flt-city" className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                  {t.cityLabel}
                </label>
                <select
                  id="flt-city"
                  value={draftFilters.city}
                  onChange={(e) => setDraftFilters((d) => ({ ...d, city: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                >
                  <option value="all">{t.allCities}</option>
                  {draftCountry === 'ALL'
                    ? WORLD_COUNTRIES.map((c) => {
                        const locs = TOP_LOCATIONS.filter((l) => l.countryCode === c.code);
                        if (locs.length === 0) return null;
                        return (
                          <optgroup
                            key={c.code}
                            label={`${c.flag} ${getCountryLabel(c.code, lang)} (${getCurrencyDisplaySymbol(c.currency, lang)})`}
                          >
                            {locs.map((loc) => (
                              <option key={loc.id} value={loc.city}>
                                {getWilayaLabel(loc.city, lang)}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })
                    : TOP_LOCATIONS.filter((l) => l.countryCode === draftCountry).map((loc) => (
                        <option key={loc.id} value={loc.city}>
                          {getWilayaLabel(loc.city, lang)} ({getCountryLabel(loc.country, lang)})
                        </option>
                      ))}
                </select>
              </div>

              {/* Max Price in draft country currency */}
              {draftCountry !== 'ALL' ? (
                (() => {
                  const dm = getCountryMeta(draftCountry);
                  const dMax = dm.maxBudget;
                  const dStep = dm.budgetStep;
                  return (
                    <div>
                      <div className="flex justify-between text-xs mb-2 gap-2">
                        <span className="font-semibold text-[var(--text-muted)]">{t.maxPrice}</span>
                        <span className="tabular-nums font-bold text-[var(--accent-text)]">
                          {formatCurrencyAmount(Math.min(draftFilters.maxPrice, dMax), dm.currency, lang)}
                          {dm.hasCentimes &&
                            ` (${formatCentimesForCurrency(Math.min(draftFilters.maxPrice, dMax), 'DZD', lang)})`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={dStep}
                        max={dMax}
                        step={dStep}
                        value={Math.min(draftFilters.maxPrice, dMax)}
                        onChange={(e) =>
                          setDraftFilters((d) => ({ ...d, maxPrice: Number(e.target.value) }))
                        }
                        className="w-full accent-[var(--accent)]"
                      />
                    </div>
                  );
                })()
              ) : (
                <p className="text-xs text-[var(--text-muted)] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2.5">
                  {t.worldBudgetHint}
                </p>
              )}

              {/* Beds & Baths */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="flt-bed" className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                    {t.minBeds}
                  </label>
                  <select
                    id="flt-bed"
                    value={draftFilters.minBeds}
                    onChange={(e) =>
                      setDraftFilters((d) => ({ ...d, minBeds: Number(e.target.value) }))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  >
                    <option value={0}>{t.any}</option>
                    <option value={1}>1+</option>
                    <option value={2}>2+</option>
                    <option value={3}>3+</option>
                    <option value={4}>4+</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="flt-bath" className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                    {t.minBaths}
                  </label>
                  <select
                    id="flt-bath"
                    value={draftFilters.minBaths}
                    onChange={(e) =>
                      setDraftFilters((d) => ({ ...d, minBaths: Number(e.target.value) }))
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  >
                    <option value={0}>{t.any}</option>
                    <option value={1}>1+</option>
                    <option value={2}>2+</option>
                    <option value={3}>3+</option>
                  </select>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">{t.amenities}</p>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES.map((am) => {
                    const active = draftFilters.amenities.includes(am.code);
                    return (
                      <button
                        key={am.code}
                        type="button"
                        onClick={() =>
                          setDraftFilters((d) => ({
                            ...d,
                            amenities: active
                              ? d.amenities.filter((c) => c !== am.code)
                              : [...d.amenities, am.code],
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {getAmenityLabel(am.code, am.label, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label htmlFor="flt-sort" className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                  {t.sortBy}
                </label>
                <select
                  id="flt-sort"
                  value={draftFilters.sortBy}
                  onChange={(e) =>
                    setDraftFilters((d) => ({
                      ...d,
                      sortBy: e.target.value as SearchFilters['sortBy'],
                    }))
                  }
                  className="w-full h-11 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                >
                  <option value="newest">{t.sortNewest}</option>
                  <option value="price-asc">{t.sortPriceAsc}</option>
                  <option value="price-desc">{t.sortPriceDesc}</option>
                  <option value="rating">{t.sortRating}</option>
                </select>
              </div>
            </div>

            <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setDraftCountry('ALL');
                  setSelectedCountry('ALL');
                  setDraftFilters(DEFAULT_FILTERS);
                  setFilters(DEFAULT_FILTERS);
                  setMapCenter(WORLD_MAP_CENTER);
                  setMapZoom(WORLD_MAP_ZOOM);
                  setSheetOpen(false);
                }}
                className="px-5 h-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {t.reset}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry(draftCountry);
                  setFilters(draftFilters);
                  if (draftFilters.city !== 'all') {
                    const loc = TOP_LOCATIONS.find((l) => l.city === draftFilters.city);
                    if (loc) {
                      setMapCenter([loc.lat, loc.lng]);
                      setMapZoom(11);
                    }
                  } else if (draftCountry === 'ALL') {
                    setMapCenter(WORLD_MAP_CENTER);
                    setMapZoom(WORLD_MAP_ZOOM);
                  } else {
                    const meta = getCountryMeta(draftCountry);
                    setMapCenter(meta.center);
                    setMapZoom(meta.zoom);
                  }
                  setSheetOpen(false);
                }}
                className="flex-1 h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                {t.applyFilters}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
