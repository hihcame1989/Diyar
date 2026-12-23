import React from 'react';
import { RiseProvider, useRise } from './context/RiseContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { BrandLogo } from './components/ui/BrandLogo';
import { AppShell } from './components/rise/AppShell';
import { AuthOnboardingViews } from './components/rise/AuthOnboardingViews';
import { HomeView } from './components/rise/HomeView';
import { SearchMapView } from './components/rise/SearchMapView';
import { FavoritesView } from './components/rise/FavoritesView';
import { PropertyDetailModal } from './components/rise/PropertyDetailModal';
import {
  MessagesView,
  NotificationsView,
} from './components/rise/MessagesNotificationsViews';
import {
  AddEditListingView,
  MyListingsView,
} from './components/rise/ListingsViews';
import { ProfileView, SupportView } from './components/rise/ProfileSupportViews';
import { AdminDashboardView, AdminLoginView } from './components/rise/AdminViews';
import { ErrorBoundary } from './components/ErrorBoundary';

const AUTH_ROUTES = new Set([
  'splash',
  'onboarding',
  'auth-choice',
  'sign-in',
  'register',
  'verify-otp',
  'profile-setup',
]);

const RiseRouter: React.FC = () => {
  const { route, authReady } = useRise();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center justify-center p-6 gap-4">
        <BrandLogo size="lg" />
      </div>
    );
  }

  if (route === 'admin-login') {
    return <AdminLoginView />;
  }

  if (route === 'admin') {
    return <AdminDashboardView />;
  }

  if (AUTH_ROUTES.has(route)) {
    return <AuthOnboardingViews />;
  }

  return (
    <AppShell>
      {route === 'home' && <HomeView />}
      {route === 'search' && <SearchMapView />}
      {route === 'favorites' && <FavoritesView />}
      {route === 'messages' && <MessagesView />}
      {route === 'notifications' && <NotificationsView />}
      {route === 'my-listings' && <MyListingsView />}
      {route === 'add-listing' && <AddEditListingView />}
      {route === 'profile' && <ProfileView />}
      {route === 'support' && <SupportView />}
      <PropertyDetailModal />
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <RiseProvider>
          <RiseRouter />
        </RiseProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
