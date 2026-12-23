import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Globe,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import {
  getCountryLabel,
  getWilayaLabel,
  usePrefs,
} from '../../context/PreferencesContext';
import {
  convertFromDzd,
  formatCentimesForCurrency,
  formatCurrencyAmount,
  formatLocalPrice,
  getCountryMeta,
  getCurrencyDisplaySymbol,
  inferCurrencyFromCountry,
  LISTING_PLANS,
  WORLD_COUNTRIES,
  WORLD_MAP_CENTER,
  WORLD_MAP_ZOOM,
} from '../../data/countries';
import { RISE_IMAGES } from '../../data/riseSeed';
import { Property } from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { BrandLogo } from '../ui/BrandLogo';
import { CountryPillStrip, LangSwitcher, ThemeToggleButton } from '../ui/PrefsControls';
import { LeafletMap } from './LeafletMap';
import { PropertyCard } from './PropertyCard';

export const LandingPage: React.FC = () => {
  const { setRoute, properties, favorites, requestAuthWithIntent } = useRise();
  const { lang, t, isRtl, selectedCountry, setSelectedCountry } = usePrefs();

  const [mapCenter, setMapCenter] = useState<[number, number]>(WORLD_MAP_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(WORLD_MAP_ZOOM);
  const [selectedMapPropId, setSelectedMapPropId] = useState<string | null>(null);

  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;

  const activeProperties = useMemo(
    () => properties.filter((p) => p.status === 'active'),
    [properties]
  );

  // Curated global showcase: 1 standout property per major market
  const featuredShowcase = useMemo(() => {
    const preferredOrder = ['DZ', 'MA', 'FR', 'AE', 'GB', 'US'];
    const picked: Property[] = [];
    const seen = new Set<string>();

    for (const code of preferredOrder) {
      const match =
        activeProperties.find(
          (p) => getCountryMeta(p.country).code === code && p.isFeatured
        ) || activeProperties.find((p) => getCountryMeta(p.country).code === code);
      if (match && !seen.has(match.id)) {
        picked.push(match);
        seen.add(match.id);
      }
    }
    if (picked.length < 6) {
      for (const p of activeProperties) {
        if (!seen.has(p.id)) {
          picked.push(p);
          seen.add(p.id);
        }
        if (picked.length >= 6) break;
      }
    }
    return picked;
  }, [activeProperties]);

  const mapProperties = useMemo(() => {
    if (selectedCountry === 'ALL') return activeProperties.slice(0, 60);
    return activeProperties.filter(
      (p) => getCountryMeta(p.country).code === selectedCountry
    );
  }, [activeProperties, selectedCountry]);

  const selectedMapProp = useMemo(
    () => mapProperties.find((p) => p.id === selectedMapPropId) || null,
    [mapProperties, selectedMapPropId]
  );

  const countByCountry = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of activeProperties) {
      const code = getCountryMeta(p.country).code;
      map[code] = (map[code] || 0) + 1;
    }
    return map;
  }, [activeProperties]);

  const handleSelectMarket = (code: string, scrollToMap = false) => {
    setSelectedCountry(code);
    setSelectedMapPropId(null);
    if (code === 'ALL') {
      setMapCenter(WORLD_MAP_CENTER);
      setMapZoom(WORLD_MAP_ZOOM);
    } else {
      const meta = getCountryMeta(code);
      setMapCenter(meta.center);
      setMapZoom(meta.zoom);
    }
    if (scrollToMap) {
      const el = document.getElementById('landing-map');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activePlanCountryMeta =
    selectedCountry === 'ALL' ? null : getCountryMeta(selectedCountry);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* 1. CLEAN 3-ZONE STICKY HEADER */}
      <header className="sticky top-0 z-40 bg-[var(--bg-surface)]/92 backdrop-blur-xl border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-[68px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer"
          >
            <BrandLogo size="md" />
          </button>

          <nav
            aria-label="Landing navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[var(--text-secondary)]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('landing-markets')}
              className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.navMarkets}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('landing-map')}
              className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.navMap}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('landing-featured')}
              className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.navExplore}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('landing-how')}
              className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.navHow}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('landing-pricing')}
              className="whitespace-nowrap shrink-0 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.navPricing}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LangSwitcher compact />
            <ThemeToggleButton className="w-9 h-9" />
            <button
              type="button"
              onClick={() => setRoute('sign-in')}
              className="hidden sm:inline-flex items-center h-9 px-3.5 rounded-xl text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {t.signIn}
            </button>
            <button
              type="button"
              onClick={() => setRoute('register')}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
            >
              <span>{t.getStarted}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. FULL-BLEED HERO */}
        <section className="relative min-h-[78vh] max-h-[820px] flex items-end bg-slate-950 text-white overflow-hidden">
          <div className="absolute inset-0">
            <SafeImage
              src={RISE_IMAGES.algiersHero}
              alt="Diyar Algiers Bay panoramic skyline"
              className="w-full h-full opacity-75"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/35" />
          </div>

          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 pt-24 pb-14 md:pb-20">
            <div className="max-w-3xl space-y-5">
              <p className="text-xs sm:text-sm font-bold tracking-wide text-emerald-300">
                {t.heroTag}
              </p>
              <h1
                className="font-extrabold tracking-tight leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.25rem, 4.6vw, 3.85rem)',
                  textWrap: 'balance',
                }}
              >
                {t.heroTitle}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-200 max-w-2xl">
                {t.heroSubtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRoute('register')}
                  className="h-12 px-7 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 shadow-lg"
                >
                  <span>{t.getStarted}</span>
                  <ForwardIcon className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('sign-in')}
                  className="h-12 px-6 rounded-xl bg-white/12 backdrop-blur-md border border-white/30 text-white text-sm font-semibold hover:bg-white/20 transition-colors cursor-pointer"
                >
                  {t.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('landing-map')}
                  className="h-12 px-5 rounded-xl text-sm font-semibold text-emerald-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>{t.openMapSearch}</span>
                </button>
              </div>

              <p className="pt-4 text-xs text-slate-300/90 font-medium">
                {t.heroTrust}
              </p>
            </div>
          </div>
        </section>

        {/* 3. GLOBAL MARKETS & NATIVE CURRENCIES */}
        <section
          id="landing-markets"
          className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-16 md:py-20 space-y-8"
        >
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              {t.marketsEyebrow}
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {t.marketsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {t.marketsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {WORLD_COUNTRIES.map((c) => {
              const active = selectedCountry === c.code;
              const count = countByCountry[c.code] || 0;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleSelectMarket(c.code, true)}
                  className={`text-start p-4 rounded-2xl border transition-all cursor-pointer group ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {c.flag}
                    </span>
                    <span className="text-xs font-extrabold tabular-nums text-[var(--accent-text)]">
                      {getCurrencyDisplaySymbol(c.currency, lang)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {getCountryLabel(c.code, lang)}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {count} {t.estatesUnit} · {c.currency}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. LIVE WORLD MAP PREVIEW */}
        <section
          id="landing-map"
          className="border-y border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 py-16 md:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)] inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.mapPreviewEyebrow}</span>
                </p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                  {t.mapPreviewTitle}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                  {t.mapPreviewSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  requestAuthWithIntent(
                    { type: 'explore-map', country: selectedCountry },
                    'register'
                  )
                }
                className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{t.exploreAllWorld}</span>
                <ForwardIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-card)]">
              <CountryPillStrip onChangeCountry={(code) => handleSelectMarket(code, false)} />
            </div>

            <div className="relative">
              <LeafletMap
                properties={mapProperties}
                selectedId={selectedMapPropId}
                onSelectProperty={(id) => setSelectedMapPropId(id)}
                center={mapCenter}
                zoom={mapZoom}
                fitToPropertiesKey={`landing-${selectedCountry}`}
                className="h-[460px] md:h-[520px] w-full shadow-[var(--shadow-card)]"
              />

              {selectedMapProp &&
                (() => {
                  const currency =
                    selectedMapProp.currency ||
                    inferCurrencyFromCountry(selectedMapProp.country);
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
                          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5 inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>
                              {meta.flag} {getWilayaLabel(selectedMapProp.city, lang)},{' '}
                              {getCountryLabel(selectedMapProp.country, lang)}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="block text-sm font-extrabold text-[var(--accent-text)] tabular-nums truncate">
                              {formatLocalPrice(
                                selectedMapProp.price,
                                currency,
                                selectedMapProp.pricePeriod,
                                lang
                              )}
                            </span>
                            {centimes && (
                              <span className="block text-[10px] text-[var(--text-muted)]">
                                {centimes}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              requestAuthWithIntent(
                                { type: 'open-property', propertyId: selectedMapProp.id },
                                'register'
                              )
                            }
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
          </div>
        </section>

        {/* 5. FEATURED PROPERTIES AROUND THE WORLD */}
        <section
          id="landing-featured"
          className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-16 md:py-20 space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                {t.featuredEyebrow}
              </p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {t.featuredLandingTitle}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {t.featuredLandingSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                requestAuthWithIntent(
                  { type: 'explore-map', country: selectedCountry },
                  'register'
                )
              }
              className="self-start sm:self-auto text-sm font-bold text-[var(--accent-text)] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.viewAll}</span>
              <ForwardIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredShowcase.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                isFavorite={favorites.includes(prop.id)}
                onToggleFavorite={(id) =>
                  requestAuthWithIntent({ type: 'favorite', propertyId: id }, 'register')
                }
                onOpen={(id) =>
                  requestAuthWithIntent({ type: 'open-property', propertyId: id }, 'register')
                }
              />
            ))}
          </div>
        </section>

        {/* 6. HOW IT WORKS */}
        <section
          id="landing-how"
          className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 md:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                {t.howEyebrow}
              </p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {t.howTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { num: '01', title: t.howStep1Title, body: t.howStep1Body },
                { num: '02', title: t.howStep2Title, body: t.howStep2Body },
                { num: '03', title: t.howStep3Title, body: t.howStep3Body },
              ].map((step) => (
                <div
                  key={step.num}
                  className="pt-6 border-t border-[var(--border-strong)] space-y-3"
                >
                  <span className="text-xs font-extrabold tabular-nums text-[var(--accent-text)]">
                    {step.num}
                  </span>
                  <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PRICING PLANS (1,500 DA · 2,500 DA · 4,000 DA) */}
        <section
          id="landing-pricing"
          className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-16 md:py-20 space-y-10"
        >
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
              {t.pricingEyebrow}
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              {t.pricingLandingTitle}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              {t.pricingLandingSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {LISTING_PLANS.map((plan) => {
              const title =
                lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;
              const tagline =
                lang === 'ar'
                  ? plan.taglineAr
                  : lang === 'fr'
                  ? plan.taglineFr
                  : plan.taglineEn;
              const features =
                lang === 'ar'
                  ? plan.featuresAr
                  : lang === 'fr'
                  ? plan.featuresFr
                  : plan.featuresEn;
              const localEq =
                activePlanCountryMeta && activePlanCountryMeta.currency !== 'DZD'
                  ? formatCurrencyAmount(
                      convertFromDzd(plan.priceDzd, activePlanCountryMeta.code),
                      activePlanCountryMeta.currency,
                      lang
                    )
                  : null;

              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl border p-7 flex flex-col justify-between gap-6 transition-all ${
                    plan.recommended
                      ? 'border-[var(--accent)] bg-[var(--bg-surface)] shadow-[var(--shadow-float)] md:-translate-y-2'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
                        {title}
                      </h3>
                      {plan.recommended && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent)] text-white text-[11px] font-bold">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>{t.recommended}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {tagline}
                    </p>

                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-extrabold tabular-nums text-[var(--text-primary)]">
                          {plan.priceDzd.toLocaleString(
                            lang === 'fr' ? 'fr-FR' : 'en-US'
                          )}
                        </span>
                        <span className="text-sm font-bold text-[var(--accent-text)]">
                          {lang === 'ar' ? 'دج' : 'DA'}
                        </span>
                      </div>
                      {localEq && (
                        <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
                          {t.approxInCurrency} {localEq} ({activePlanCountryMeta?.flag})
                        </p>
                      )}
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 tabular-nums">
                        {plan.durationDays} {t.daysVisible} · {plan.maxPhotos} {t.upToPhotos}
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                        >
                          <Check
                            className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      requestAuthWithIntent(
                        { type: 'select-plan', planId: plan.id, country: selectedCountry },
                        'register'
                      )
                    }
                    className={`w-full h-12 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                      plan.recommended
                        ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] text-[var(--text-primary)]'
                    }`}
                  >
                    {t.publishWithPlan}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. QUIET FINAL CTA BAND */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pb-16 md:pb-20">
          <div className="rounded-3xl bg-gradient-to-br from-[#0F6A52] to-[#0A4636] text-white p-8 sm:p-12 md:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-[var(--shadow-card)]">
            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                {t.ctaTitle}
              </h2>
              <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                {t.ctaSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setRoute('register')}
                className="h-12 px-7 rounded-xl bg-white text-[#0F6A52] hover:bg-emerald-50 text-sm font-extrabold cursor-pointer inline-flex items-center gap-2 transition-colors"
              >
                <span>{t.createAccount}</span>
                <ForwardIcon className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setRoute('sign-in')}
                className="h-12 px-6 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {t.signIn}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 9. FOOTER WITH AUTHOR CREDIT */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-md">
              <BrandLogo size="sm" />
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t.footerTagline}
              </p>
            </div>

            <nav
              aria-label="Landing footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[var(--text-secondary)]"
            >
              <button
                type="button"
                onClick={() => scrollToSection('landing-markets')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                {t.navMarkets}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('landing-map')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                {t.navMap}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('landing-pricing')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                {t.navPricing}
              </button>
              <button
                type="button"
                onClick={() => setRoute('sign-in')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => setRoute('register')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                {t.register}
              </button>
              <button
                type="button"
                onClick={() => setRoute('admin-login')}
                className="hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                Admin
              </button>
            </nav>
          </div>

          <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <p className="text-[var(--text-muted)]">
              © {new Date().getFullYear()} {t.brand} · {t.allRights}
            </p>
            <p className="font-bold text-[var(--text-primary)] tracking-tight">
              {lang === 'ar' ? (
                <span>
                  من تطوير <span className="text-[var(--accent-text)]">Ouchefoune Hicham</span>
                </span>
              ) : lang === 'fr' ? (
                <span>
                  Réalisé par <span className="text-[var(--accent-text)]">Ouchefoune Hicham</span>
                </span>
              ) : (
                <span>
                  Made by <span className="text-[var(--accent-text)]">Ouchefoune Hicham</span>
                </span>
              )}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
