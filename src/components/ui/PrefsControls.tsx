import React from 'react';
import { Globe, Moon, Sun } from 'lucide-react';
import { AppLang, usePrefs } from '../../context/PreferencesContext';
import {
  getCurrencyDisplaySymbol,
  getLocalizedCountryName,
  WORLD_COUNTRIES,
} from '../../data/countries';

const LANG_OPTIONS: { id: AppLang; label: string }[] = [
  { id: 'fr', label: 'FR' },
  { id: 'ar', label: 'عربي' },
  { id: 'en', label: 'EN' },
];

export const LangSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang, setLang } = usePrefs();
  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center p-0.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] shrink-0"
    >
      {LANG_OPTIONS.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLang(opt.id)}
            aria-pressed={active}
            className={`${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export const ThemeToggleButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme, t } = usePrefs();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
      title={theme === 'dark' ? t.lightMode : t.darkMode}
      className={`w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${className}`}
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
};

export const CountrySelect: React.FC<{
  compact?: boolean;
  onChangeCountry?: (code: string) => void;
  className?: string;
}> = ({ compact = false, onChangeCountry, className = '' }) => {
  const { lang, selectedCountry, setSelectedCountry, t } = usePrefs();

  return (
    <label
      className={`relative inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition-colors shrink-0 ${
        compact ? 'h-9 px-2.5' : 'h-10 px-3.5'
      } ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
      <select
        aria-label={t.countryFilterLabel}
        value={selectedCountry}
        onChange={(e) => {
          setSelectedCountry(e.target.value);
          onChangeCountry?.(e.target.value);
        }}
        className={`bg-transparent text-[var(--text-primary)] font-semibold outline-none cursor-pointer pe-1 ${
          compact ? 'text-[11px] max-w-[116px]' : 'text-xs'
        }`}
      >
        <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
          🌍 {t.worldAll}
        </option>
        {WORLD_COUNTRIES.map((c) => (
          <option
            key={c.code}
            value={c.code}
            className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            {c.flag} {getLocalizedCountryName(c.code, lang)} ({getCurrencyDisplaySymbol(c.currency, lang)})
          </option>
        ))}
      </select>
    </label>
  );
};

export const CountryPillStrip: React.FC<{
  onChangeCountry?: (code: string) => void;
  className?: string;
}> = ({ onChangeCountry, className = '' }) => {
  const { lang, selectedCountry, setSelectedCountry, t } = usePrefs();

  const pick = (code: string) => {
    setSelectedCountry(code);
    onChangeCountry?.(code);
  };

  return (
    <div
      role="tablist"
      aria-label={t.countryFilterLabel}
      className={`flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 ${className}`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={selectedCountry === 'ALL'}
        onClick={() => pick('ALL')}
        className={`px-3.5 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-all inline-flex items-center gap-1.5 ${
          selectedCountry === 'ALL'
            ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] border-[var(--text-primary)] shadow-sm'
            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
        }`}
      >
        <span aria-hidden="true">🌍</span>
        <span>{t.worldAll}</span>
      </button>

      {WORLD_COUNTRIES.map((c) => {
        const active = selectedCountry === c.code;
        return (
          <button
            key={c.code}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => pick(c.code)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-all inline-flex items-center gap-1.5 ${
              active
                ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span aria-hidden="true">{c.flag}</span>
            <span>{getLocalizedCountryName(c.code, lang)}</span>
            <span className={`text-[10px] font-bold ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
              {getCurrencyDisplaySymbol(c.currency, lang)}
            </span>
          </button>
        );
      })}
    </div>
  );
};
