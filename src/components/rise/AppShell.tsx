import React from 'react';
import {
  Compass,
  Globe,
  Heart,
  Home,
  MessageSquare,
  Plus,
  User,
  WifiOff,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';
import { AppRoute } from '../../types/rise';
import { PWAInstallButton } from '../ui/PWAInstallButton';
import { CountrySelect, LangSwitcher, ThemeToggleButton } from '../ui/PrefsControls';
import { BrandLogo } from '../ui/BrandLogo';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    route,
    setRoute,
    unreadMessages,
    startEditListing,
    isOnline,
    isAdmin,
    toast,
  } = useRise();
  const { t, lang } = usePrefs();

  const tabs: { id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'search', label: t.navExplore, icon: Compass },
    { id: 'favorites', label: t.navSaved, icon: Heart },
    { id: 'messages', label: t.navMessages, icon: MessageSquare },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  const isTabActive = (tabId: AppRoute) => {
    if (tabId === 'profile' && (route === 'my-listings' || route === 'add-listing' || route === 'support')) {
      return true;
    }
    if (tabId === 'home' && route === 'notifications') return true;
    return route === tabId;
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* Desktop Top Navigation — clean modern bar */}
      <header className="hidden md:block sticky top-0 z-30 bg-[var(--bg-surface)]/90 backdrop-blur-xl border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-8 h-[68px] flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setRoute('home')}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandLogo size="md" />
          </button>

          <nav aria-label="Main navigation" className="flex items-center gap-6 text-sm font-semibold">
            {tabs.map((tab) => {
              const active = isTabActive(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoute(tab.id)}
                  className={`py-1.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'text-[var(--accent-text)] border-[var(--accent)]'
                      : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === 'messages' && unreadMessages > 0 && (
                    <span className="text-[11px] tabular-nums text-[var(--accent-text)] font-bold">
                      ({unreadMessages})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <CountrySelect compact />
            <LangSwitcher compact />
            <ThemeToggleButton />
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => startEditListing(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.listProperty}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Sticky Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[var(--bg-surface)]/92 backdrop-blur-xl border-b border-[var(--border-subtle)] px-3.5 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setRoute('home')}
          className="whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogo size="sm" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <CountrySelect compact />
          <LangSwitcher compact />
          <ThemeToggleButton className="w-8 h-8" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-8">{children}</main>

      {/* Global Modern Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-8 mb-16 md:mb-0 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-md">
              <button
                type="button"
                onClick={() => setRoute('home')}
                className="cursor-pointer"
              >
                <BrandLogo size="sm" />
              </button>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t.footerTagline}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{t.nativeCurrencyNote}</span>
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[var(--text-secondary)]">
              <button type="button" onClick={() => setRoute('home')} className="hover:text-[var(--accent-text)] cursor-pointer transition-colors">
                {t.navHome}
              </button>
              <button type="button" onClick={() => setRoute('search')} className="hover:text-[var(--accent-text)] cursor-pointer transition-colors">
                {t.navExplore}
              </button>
              <button type="button" onClick={() => setRoute('favorites')} className="hover:text-[var(--accent-text)] cursor-pointer transition-colors">
                {t.navSaved}
              </button>
              <button type="button" onClick={() => startEditListing(null)} className="hover:text-[var(--accent-text)] cursor-pointer transition-colors">
                {t.listProperty}
              </button>
              <button type="button" onClick={() => setRoute('support')} className="hover:text-[var(--accent-text)] cursor-pointer transition-colors">
                {t.faqSupport}
              </button>
              <button
                type="button"
                onClick={() => setRoute(isAdmin ? 'admin' : 'admin-login')}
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

      {/* Offline Banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 start-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-surface)] text-xs font-semibold shadow-[var(--shadow-float)]"
        >
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 end-4 z-50 px-5 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-medium shadow-[var(--shadow-float)] max-w-sm"
        >
          {toast}
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-xl border-t border-[var(--border-subtle)] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoute(tab.id)}
                className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    active ? 'bg-[var(--accent-soft)]' : ''
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] stroke-[2]" aria-hidden="true" />
                </span>
                <span className="text-[10px] font-semibold tracking-tight leading-none truncate max-w-[68px]">
                  {tab.label}
                </span>
                {tab.id === 'messages' && unreadMessages > 0 && (
                  <span
                    className="absolute top-1 end-[20%] min-w-[16px] h-4 px-1 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold tabular-nums flex items-center justify-center"
                    aria-label={`${unreadMessages}`}
                  >
                    {unreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
