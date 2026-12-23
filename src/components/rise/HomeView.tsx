import React, { useMemo, useState } from 'react';
import { Bell, Check, Plus, Search, SlidersHorizontal, Star } from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import {
  getCountryLabel,
  getWilayaLabel,
  usePrefs,
} from '../../context/PreferencesContext';
import {
  convertFromDzd,
  formatCurrencyAmount,
  getCountryMeta,
  LISTING_PLANS,
} from '../../data/countries';
import { RISE_IMAGES, TOP_LOCATIONS } from '../../data/riseSeed';
import { PropertyType } from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { CountryPillStrip } from '../ui/PrefsControls';
import { PropertyCard } from './PropertyCard';

export const HomeView: React.FC = () => {
  const {
    user,
    properties,
    agents,
    favorites,
    toggleFavorite,
    openProperty,
    setRoute,
    unreadNotifications,
    openSearchForCity,
    openSearchForType,
    openOrCreateChatWithAgent,
    startEditListing,
  } = useRise();
  const { lang, t, selectedCountry } = usePrefs();

  const [category, setCategory] = useState<PropertyType | 'all'>('all');
  const [quickQuery, setQuickQuery] = useState('');

  const categories: { id: PropertyType | 'all'; label: string }[] = [
    { id: 'all', label: t.allEstates },
    { id: 'apartment', label: t.apartments },
    { id: 'villa', label: t.villas },
    { id: 'house', label: t.houses },
    { id: 'land', label: t.land },
  ];

  const firstName = (user?.fullName || (lang === 'ar' ? 'ضيف' : 'Invité')).split(' ')[0];

  const countryFiltered = useMemo(() => {
    const active = properties.filter((p) => p.status === 'active');
    if (selectedCountry === 'ALL') return active;
    return active.filter((p) => getCountryMeta(p.country).code === selectedCountry);
  }, [properties, selectedCountry]);

  const featured = useMemo(() => {
    const filtered =
      category === 'all'
        ? countryFiltered
        : countryFiltered.filter((p) => p.propertyType === category);
    const flagged = filtered.filter((p) => p.isFeatured);
    return (flagged.length >= 3 ? flagged : filtered).slice(0, 8);
  }, [countryFiltered, category]);

  const cityCounts = useMemo(() => {
    const map: Record<string, number> = {};
    properties.forEach((p) => {
      if (p.status !== 'active') return;
      map[p.city] = (map[p.city] || 0) + 1;
    });
    return map;
  }, [properties]);

  const visibleLocations = useMemo(() => {
    if (selectedCountry === 'ALL') return TOP_LOCATIONS;
    const matches = TOP_LOCATIONS.filter((l) => l.countryCode === selectedCountry);
    return matches.length > 0 ? matches : TOP_LOCATIONS;
  }, [selectedCountry]);

  const recentFeed = useMemo(
    () =>
      countryFiltered
        .filter((p) => category === 'all' || p.propertyType === category)
        .slice(0, 6),
    [countryFiltered, category]
  );

  const activeCountryMeta =
    selectedCountry === 'ALL' ? null : getCountryMeta(selectedCountry);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      openSearchForCity(quickQuery.trim());
    } else {
      setRoute('search');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-5 md:pt-8 space-y-9">
      {/* Modern Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border border-[var(--border-subtle)] min-h-[270px] md:min-h-[320px] flex flex-col justify-between p-6 md:p-10 shadow-[var(--shadow-card)]">
        <div className="absolute inset-0">
          <SafeImage
            src={RISE_IMAGES.algiersHero}
            alt="Bay of Algiers and global residences"
            className="w-full h-full"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/58 to-slate-950/32" />
        </div>

        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-emerald-300">
              {activeCountryMeta
                ? `${activeCountryMeta.flag} ${getCountryLabel(activeCountryMeta.code, lang)} · ${activeCountryMeta.currencySymbol}`
                : `🌍 ${t.worldLabel} · ${t.nativeCurrencyNote}`}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
              {t.greetingPrefix}, {firstName}.
              <br />
              <span className="font-semibold text-white/90 text-xl sm:text-2xl md:text-3xl">
                {t.greetingPrompt}
              </span>
            </h1>
          </div>

          <button
            type="button"
            aria-label={t.notifications}
            onClick={() => setRoute('notifications')}
            className="relative w-11 h-11 shrink-0 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>
        </div>

        {/* Embedded Search Bar */}
        <form onSubmit={handleQuickSearch} className="relative z-10 mt-6 flex items-center gap-2.5 max-w-2xl">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[var(--text-muted)] absolute start-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-12 ps-11 pe-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-lg"
            />
          </div>
          <button
            type="button"
            aria-label={t.filters}
            onClick={() => setRoute('search')}
            className="h-12 w-12 shrink-0 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white flex items-center justify-center cursor-pointer transition-colors shadow-lg"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Global Country & Currency Switcher */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold text-[var(--text-muted)] tracking-wide">
            {t.countryFilterLabel}
          </h2>
          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
            {t.nativeCurrencyNote}
          </span>
        </div>
        <CountryPillStrip />
      </section>

      {/* Category Filter Strip */}
      <div
        role="tablist"
        aria-label={t.propertyType}
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {categories.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Featured Estates Horizontal Carousel */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.featuredTitle}
            {activeCountryMeta && (
              <span className="text-base font-semibold text-[var(--text-muted)] ms-2">
                {activeCountryMeta.flag} {getCountryLabel(activeCountryMeta.code, lang)}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={() => openSearchForType(category)}
            className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer whitespace-nowrap"
          >
            {t.viewAll} ({countryFiltered.length})
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {featured.map((prop) => (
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
      </section>

      {/* Top Destinations / Wilayas */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {selectedCountry === 'DZ' ? t.topLocations : t.countryFilterLabel}
          </h2>
          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
            {visibleLocations.length}
          </span>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2">
          {visibleLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => openSearchForCity(loc.city)}
              className="group w-[184px] shrink-0 text-start rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden cursor-pointer shadow-[var(--shadow-card)] hover:border-[var(--border-strong)] transition-all"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={loc.image}
                  alt={getWilayaLabel(loc.city, lang)}
                  fallbackTitle={getWilayaLabel(loc.city, lang)}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <span className="absolute bottom-2 start-2 text-[11px] font-bold text-white drop-shadow">
                  {getCountryMeta(loc.countryCode).flag} {getCountryMeta(loc.countryCode).currencySymbol}
                </span>
              </div>
              <div className="p-3">
                <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {getWilayaLabel(loc.city, lang)}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5 truncate">
                  {getCountryLabel(loc.country, lang)} · {cityCounts[loc.city] || 0} {t.estatesUnit}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Listing Plans Showcase (1500 DA / 2500 DA / 4000 DA) */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 shadow-[var(--shadow-card)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[var(--accent-text)]">{t.listProperty}</p>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {t.plansTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl">
              {t.plansSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startEditListing(null)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.listProperty}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LISTING_PLANS.map((plan) => {
            const name = lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;
            const tagline =
              lang === 'ar' ? plan.taglineAr : lang === 'fr' ? plan.taglineFr : plan.taglineEn;
            const features =
              lang === 'ar' ? plan.featuresAr : lang === 'fr' ? plan.featuresFr : plan.featuresEn;
            const showAlt = selectedCountry !== 'ALL' && selectedCountry !== 'DZ';
            const altMeta = showAlt ? getCountryMeta(selectedCountry) : null;
            const convertedPrice = altMeta
              ? formatCurrencyAmount(convertFromDzd(plan.priceDzd, altMeta.code), altMeta.currency, lang)
              : null;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 flex flex-col justify-between gap-5 border transition-all ${
                  plan.recommended
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[var(--text-primary)]">{name}</h3>
                    {plan.recommended && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                        {t.recommended}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-[var(--accent-text)] tabular-nums">
                      {formatCurrencyAmount(plan.priceDzd, 'DZD', lang)}
                    </p>
                    {convertedPrice && (
                      <p className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums mt-0.5">
                        {t.approxInCurrency} {convertedPrice}
                      </p>
                    )}
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{tagline}</p>
                  </div>
                  <ul className="space-y-2 text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                    {features.slice(0, 3).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => startEditListing(null, plan.id)}
                  className={`w-full h-10 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    plan.recommended
                      ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {t.publishWithPlan}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top Agencies & Advisors */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.topAgents}
          </h2>
          <span className="text-xs font-medium text-[var(--text-muted)]">{t.verifiedAdvisors}</span>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2">
          {agents.slice(0, 8).map((ag) => (
            <div
              key={ag.id}
              className="w-[228px] shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: ag.accentBg }}
                  className="w-11 h-11 rounded-full shrink-0 text-white text-sm font-bold flex items-center justify-center"
                >
                  {ag.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {ag.fullName}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {getWilayaLabel(ag.city, lang)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-1 font-bold tabular-nums text-[var(--text-primary)]">
                  <Star className="w-3.5 h-3.5 fill-[var(--amber-fill)] text-[var(--amber-fill)]" aria-hidden="true" />
                  {ag.ratingAvg.toFixed(2)}
                </span>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {ag.listingCount} {t.listingsUnit}
                </span>
              </div>
              <button
                type="button"
                onClick={() => openOrCreateChatWithAgent(ag.id)}
                className="w-full py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                {t.messageAdvisor}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Listings Grid */}
      <section className="space-y-4 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {selectedCountry === 'ALL' ? t.featuredTitle : t.exploreResidences}
          </h2>
          <button
            type="button"
            onClick={() => setRoute('search')}
            className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            {t.openMapSearch}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recentFeed.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              isFavorite={favorites.includes(prop.id)}
              onToggleFavorite={toggleFavorite}
              onOpen={openProperty}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
