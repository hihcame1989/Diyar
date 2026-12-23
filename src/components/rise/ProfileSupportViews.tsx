import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CreditCard,
  Crown,
  HelpCircle,
  Home,
  LogOut,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';
import { formatCurrencyAmount, getPlanById, LISTING_PLANS } from '../../data/countries';
import { ListingPlanId } from '../../types/rise';
import { cardTokenSchema, supportTicketSchema } from '../../lib/validation';
import { CountrySelect, LangSwitcher, ThemeToggleButton } from '../ui/PrefsControls';

export const ProfileView: React.FC = () => {
  const {
    user,
    isAdmin,
    updateProfile,
    resendVerificationEmail,
    refreshVerificationStatus,
    transactions,
    reviews,
    properties,
    activePlan,
    activatePlan,
    startEditListing,
    paymentMethods,
    addPaymentMethod,
    removePaymentMethod,
    setRoute,
    signOut,
    deleteAccount,
    showToast,
  } = useRise();
  const { lang, t, theme } = usePrefs();

  const [tab, setTab] = useState<'edit' | 'transactions' | 'reviews' | 'payments'>('edit');
  const [name, setName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [localAvatarPreview, setLocalAvatarPreview] = useState<string | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [verBusy, setVerBusy] = useState(false);
  const [verNotice, setVerNotice] = useState<string | null>(null);

  const [cardHolder, setCardHolder] = useState(user?.fullName || '');
  const [last4, setLast4] = useState('');
  const [brand, setBrand] = useState<'Visa' | 'Mastercard' | 'Amex'>('Visa');
  const [pmBusy, setPmBusy] = useState(false);
  const [pmError, setPmError] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [planModalId, setPlanModalId] = useState<ListingPlanId | null>(null);
  const [planBusy, setPlanBusy] = useState(false);
  const [planPmId, setPlanPmId] = useState<string>('cib-test');

  const myReviews = reviews.filter((r) => r.userId === (user?.id || ''));
  const myListings = properties.filter((p) => p.ownerId === (user?.id || ''));
  const activeTierPlan = activePlan;
  const modalPlan = planModalId ? getPlanById(planModalId) : null;

  const handleConfirmPlan = async () => {
    if (!modalPlan) return;
    setPlanBusy(true);
    const pm =
      planPmId === 'cib-test'
        ? undefined
        : paymentMethods.find((m) => m.id === planPmId) || paymentMethods[0];
    const label = pm ? `${pm.brand} •••• ${pm.last4}` : 'CIB / Edahabia (Test)';
    await activatePlan(modalPlan.id, label);
    setPlanBusy(false);
    setPlanModalId(null);
  };

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLocalAvatarPreview(String(reader.result));
      showToast('Avatar preview updated.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileBusy(true);
    try {
      await updateProfile({
        fullName: name.trim() || user?.fullName,
        phone: phone.trim(),
        bio: bio.trim(),
      });
      showToast(t.saveProfile);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setProfileBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setVerBusy(true);
    setVerNotice(null);
    const res = await resendVerificationEmail();
    setVerBusy(false);
    setVerNotice(res.ok ? t.verifyTitle : res.error || 'Error');
  };

  const handleRefreshVerification = async () => {
    setVerBusy(true);
    setVerNotice(null);
    try {
      const ok = await refreshVerificationStatus();
      setVerNotice(ok ? t.emailVerified : t.emailPending);
    } finally {
      setVerBusy(false);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = cardTokenSchema.safeParse({
      cardHolder,
      last4,
      expMonth: 11,
      expYear: 2029,
      brand,
    });
    if (!res.success) {
      setPmError(res.error.issues[0].message);
      return;
    }
    setPmError(null);
    setPmBusy(true);
    try {
      await addPaymentMethod({
        brand: res.data.brand,
        last4: res.data.last4,
        expMonth: res.data.expMonth,
        expYear: res.data.expYear,
      });
      setLast4('');
    } catch (err) {
      setPmError(err instanceof Error ? err.message : 'Error');
    } finally {
      setPmBusy(false);
    }
  };

  const handleRemoveCard = async (id: string) => {
    setPmError(null);
    try {
      await removePaymentMethod(id);
    } catch (err) {
      setPmError(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeleteBusy(true);
    const res = await deleteAccount();
    setDeleteBusy(false);
    if (!res.ok) {
      setDeleteError(res.error || 'Could not delete account.');
      return;
    }
    setDeleteConfirm(false);
  };

  const avatarSrc = localAvatarPreview || user?.avatarUrl || null;
  const currency = lang === 'ar' ? 'دج' : 'DA';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-[var(--border-subtle)] pb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] overflow-hidden flex items-center justify-center text-xl font-extrabold text-[var(--accent-text)] shrink-0">
            {avatarSrc ? (
              <img src={avatarSrc} alt={user?.fullName || 'Member'} className="w-full h-full object-cover" />
            ) : (
              (user?.fullName || 'DY').slice(0, 2).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {user?.fullName || `${t.brand} Member`}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              {user?.email} · {user?.locationLabel || 'Alger, Algérie'}
            </p>
            {user?.provider === 'email' && (
              <p
                className={`text-[11px] mt-1 font-semibold ${
                  user.emailVerified ? 'text-[var(--accent-text)]' : 'text-[var(--amber)]'
                }`}
              >
                {user.emailVerified ? t.emailVerified : t.emailPending}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRoute('my-listings')}
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{t.myListings}</span>
          </button>
          <button
            type="button"
            onClick={() => setRoute('support')}
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{t.faqSupport}</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setRoute('admin')}
              className="px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Current Plan Card */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTierPlan?.id === 'premium'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : activeTierPlan
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {activeTierPlan?.id === 'premium' ? (
                <Crown className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Sparkles className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {t.currentPlanTitle}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
                  {activeTierPlan
                    ? lang === 'ar'
                      ? activeTierPlan.nameAr
                      : lang === 'fr'
                      ? activeTierPlan.nameFr
                      : activeTierPlan.nameEn
                    : t.freeExplorerPlan}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--accent-soft)] text-[var(--accent-text)] tabular-nums">
                  {activeTierPlan
                    ? `${activeTierPlan.priceDzd.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} ${currency}`
                    : '0 ' + currency}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] max-w-xl leading-relaxed">
                {activeTierPlan
                  ? `${activeTierPlan.durationDays} ${t.daysVisible} · ${activeTierPlan.maxPhotos} ${t.upToPhotos} · ${myListings.length} ${t.activeListingsLabel.toLowerCase()}`
                  : t.freeExplorerDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startEditListing(null, activeTierPlan?.id)}
            className="h-11 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.listProperty}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[var(--border-subtle)]">
          {LISTING_PLANS.map((plan) => {
            const isCurrent = activeTierPlan?.id === plan.id;
            const title =
              lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  if (isCurrent) {
                    startEditListing(null, plan.id);
                    return;
                  }
                  setPlanPmId(paymentMethods[0]?.id || 'cib-test');
                  setPlanModalId(plan.id);
                }}
                className={`text-start rounded-2xl border p-3.5 flex items-center justify-between gap-2 text-xs transition-all cursor-pointer ${
                  isCurrent
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]/70'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 hover:border-[var(--accent)]'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-[var(--text-primary)] truncate">{title}</p>
                  <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {plan.durationDays}d · {plan.maxPhotos} photos
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <p className="font-extrabold text-[var(--accent-text)] tabular-nums">
                    {plan.priceDzd.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} {currency}
                  </p>
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--accent-text)]">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>{t.planActiveBadge}</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-[var(--text-muted)] underline">
                      {lang === 'ar' ? 'اختيار' : lang === 'fr' ? 'Choisir' : 'Select'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Preferences Strip (Country, Language & Theme) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)]">{t.countryFilterLabel}</span>
          <CountrySelect />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)]">{t.languageLabel}</span>
          <LangSwitcher />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)]">
            {theme === 'dark' ? t.darkMode : t.lightMode}
          </span>
          <ThemeToggleButton />
        </div>
      </div>

      {/* Email Verification */}
      {user?.provider === 'email' && !user.emailVerified && (
        <div className="rounded-2xl border border-[var(--amber)]/40 bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <p className="font-bold text-[var(--text-primary)]">{t.verifyEmailTitle}</p>
            <p className="text-[var(--text-secondary)]">{user.email}</p>
            {verNotice && <p className="text-[var(--accent-text)] font-semibold">{verNotice}</p>}
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              disabled={verBusy}
              onClick={handleResendVerification}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-semibold cursor-pointer disabled:opacity-50"
            >
              {t.resend}
            </button>
            <button
              type="button"
              disabled={verBusy}
              onClick={handleRefreshVerification}
              className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold cursor-pointer disabled:opacity-50"
            >
              {t.iveVerified}
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {[
          { id: 'edit' as const, label: t.editProfile },
          { id: 'transactions' as const, label: `${t.transactions} (${transactions.length})` },
          { id: 'reviews' as const, label: `${t.myReviews} (${myReviews.length})` },
          { id: 'payments' as const, label: t.paymentMethods },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Edit */}
      {tab === 'edit' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5 max-w-2xl shadow-[var(--shadow-card)]"
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.previewAvatar}</span>
              <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
            </label>
            <span className="text-[11px] text-[var(--text-muted)]">{t.syncHint}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.fullNameLabel}
              </label>
              <input
                id="pf-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="pf-phone" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.phoneLabel}
              </label>
              <input
                id="pf-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+213 550..."
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="pf-bio" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              {t.bioLabel}
            </label>
            <textarea
              id="pf-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
            />
          </div>
          {profileError && <p className="text-xs text-[var(--danger)]">{profileError}</p>}
          <button
            type="submit"
            disabled={profileBusy}
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {profileBusy ? t.saving : t.saveProfile}
          </button>
        </form>
      )}

      {/* Transactions */}
      {tab === 'transactions' && (
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <div className="p-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center text-sm text-[var(--text-secondary)]">
              {t.noTransactions}
            </div>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    {tx.reference} · {tx.periodLabel} · {tx.paymentLabel}
                  </p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">{tx.propertyTitle}</p>
                </div>
                <div className="text-end">
                  <p className="text-xl font-extrabold text-[var(--accent-text)] tabular-nums">
                    {tx.total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}{' '}
                    {tx.periodLabel.match(/\((?:.*?\b)?(MAD|TND|EUR|AED|SAR|TRY|GBP|USD|DZD|DA)\b\)/)?.[1] ||
                      currency}
                  </p>
                  <p className="text-xs font-semibold text-[var(--accent-text)] capitalize">
                    {tx.status}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reviews */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {myReviews.length === 0 ? (
            <div className="p-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center text-sm text-[var(--text-secondary)]">
              {t.noReviews}
            </div>
          ) : (
            myReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1.5"
              >
                <p className="text-xs font-bold text-[var(--amber)] tabular-nums">
                  {rev.rating}.0 / 5
                </p>
                <p className="text-sm text-[var(--text-primary)]">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Payments */}
      {tab === 'payments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3">
            {paymentMethods.map((pm) => (
              <div
                key={pm.id}
                className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold tabular-nums">
                      {pm.brand} •••• {pm.last4}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] tabular-nums">
                      {pm.expMonth}/{pm.expYear}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCard(pm.id)}
                  className="text-xs font-semibold text-[var(--danger)] cursor-pointer"
                >
                  {t.remove}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddCard}
            className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3 text-sm"
          >
            <p className="text-base font-bold">{t.addCardTitle}</p>
            <input
              type="text"
              placeholder={t.cardHolder}
              value={cardHolder}
              onChange={(e) => setCardHolder(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as 'Visa' | 'Mastercard' | 'Amex')}
                className="h-10 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
              >
                <option value="Visa">CIB / Visa</option>
                <option value="Mastercard">Edahabia / MC</option>
                <option value="Amex">Amex</option>
              </select>
              <input
                type="text"
                maxLength={4}
                placeholder={t.last4}
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, ''))}
                className="h-10 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] tabular-nums"
              />
            </div>
            {pmError && <p className="text-xs text-[var(--danger)]">{pmError}</p>}
            <button
              type="submit"
              disabled={pmBusy}
              className="w-full h-10 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {pmBusy ? t.saving : t.saveCardToken}
            </button>
          </form>
        </div>
      )}

      {/* Account */}
      <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => signOut()}
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{t.logout}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDeleteError(null);
            setDeleteConfirm(true);
          }}
          className="px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--danger)] inline-flex items-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.deleteAccount}</span>
        </button>
      </div>

      {modalPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => !planBusy && setPlanModalId(null)}
        >
          <div
            className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 max-w-md w-full space-y-5 shadow-[var(--shadow-float)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                {t.plansTitle}
              </p>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
                  {lang === 'ar' ? modalPlan.nameAr : lang === 'fr' ? modalPlan.nameFr : modalPlan.nameEn}
                </h2>
                <span className="text-xl font-extrabold text-[var(--accent-text)] tabular-nums">
                  {formatCurrencyAmount(modalPlan.priceDzd, 'DZD', lang)}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {modalPlan.durationDays} {t.daysVisible} · {modalPlan.maxPhotos} {t.upToPhotos}
              </p>
            </div>

            <ul className="space-y-2 text-xs text-[var(--text-secondary)] border-y border-[var(--border-subtle)] py-4">
              {(lang === 'ar'
                ? modalPlan.featuresAr
                : lang === 'fr'
                ? modalPlan.featuresFr
                : modalPlan.featuresEn
              ).map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div>
              <label htmlFor="prof-plan-pm" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.paymentMethod}
              </label>
              <select
                id="prof-plan-pm"
                value={planPmId}
                onChange={(e) => setPlanPmId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.id}>
                    {pm.brand} •••• {pm.last4}
                  </option>
                ))}
                <option value="cib-test">CIB / Edahabia (Test)</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={planBusy}
                onClick={() => setPlanModalId(null)}
                className="px-5 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={planBusy}
                onClick={handleConfirmPlan}
                className="flex-1 h-11 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {planBusy
                  ? t.processing
                  : `${lang === 'ar' ? 'تفعيل الباقة' : lang === 'fr' ? 'Activer le forfait' : 'Activate plan'} · ${formatCurrencyAmount(modalPlan.priceDzd, 'DZD', lang)}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 max-w-sm w-full space-y-4 shadow-[var(--shadow-float)]">
            <h2 className="text-xl font-bold">{t.deleteAccountTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.deleteAccountBody}</p>
            {deleteError && <p className="text-xs text-[var(--danger)]">{deleteError}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                disabled={deleteBusy}
                onClick={() => setDeleteConfirm(false)}
                className="flex-1 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={deleteBusy}
                onClick={handleDeleteAccount}
                className="flex-1 h-11 rounded-xl bg-red-600 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {deleteBusy ? t.removing : t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const SupportView: React.FC = () => {
  const { setRoute, user, submitSupportTicket, supportTickets } = useRise();
  const { t, lang, isRtl } = usePrefs();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const faqs =
    lang === 'ar'
      ? [
          {
            q: 'كيف يتم حساب الأسعار بالدينار والسنتيم في ديار؟',
            a: 'كل 10 مليون دينار (10,000,000 دج) تساوي 1 مليار سنتيم. يعرض ديار السعرين معاً في كل إعلان جزائري مع العملة المحلية لباقي دول العالم.',
          },
          {
            q: 'هل يمكن تعديل أو حذف إعلاني بعد النشر؟',
            a: 'نعم، ادخل إلى حسابي ثم إعلاناتي لتعديل السعر أو الصور أو الموقع على الخريطة أو تغيير الحالة.',
          },
        ]
      : [
          {
            q: 'Comment fonctionnent les prix en DA et en centimes ?',
            a: '10 000 000 DA correspond à 1 Milliard de centimes. Diyar affiche automatiquement les deux notations sur chaque annonce de vente en Algérie et la devise locale pour chaque pays.',
          },
          {
            q: 'Puis-je modifier ou suspendre mon annonce ?',
            a: 'Oui, ouvrez Profil → Mes annonces pour changer le prix, les photos, le repère sur la carte ou le statut.',
          },
        ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = supportTicketSchema.safeParse({ subject, email, message });
    if (!res.success) {
      setError(res.error.issues[0].message);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await submitSupportTicket(res.data.subject, res.data.email, res.data.message);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-8">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <button
          type="button"
          onClick={() => setRoute('profile')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-2 cursor-pointer"
        >
          <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.backToProfile}</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.faqSupport}</h1>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="px-5">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full py-4 flex items-center justify-between gap-4 text-start cursor-pointer"
              >
                <span className="text-base font-bold text-[var(--text-primary)]">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open && (
                <p className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4 text-sm shadow-[var(--shadow-card)]"
      >
        <h2 className="text-xl font-bold">{t.contactConcierge}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder={t.subject}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          />
          <input
            type="email"
            placeholder={t.emailLabel}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
          />
        </div>
        <textarea
          rows={4}
          placeholder={t.howCanWeHelp}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
        />
        {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
        >
          {busy ? t.sending : t.sendTicket}
        </button>
      </form>

      {supportTickets.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[var(--text-muted)]">{t.submittedTickets}</h3>
          {supportTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm"
            >
              <div className="flex justify-between">
                <span className="font-bold">{ticket.subject}</span>
                <span className="text-xs font-semibold text-[var(--accent-text)] capitalize">
                  {ticket.status}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{ticket.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
