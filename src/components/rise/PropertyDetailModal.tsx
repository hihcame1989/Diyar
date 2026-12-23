import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  Star,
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
  convertCurrency,
  formatCentimesForCurrency,
  formatCurrencyAmount,
  formatLocalPrice,
  getCountryMeta,
  inferCurrencyFromCountry,
} from '../../data/countries';
import { AMENITIES } from '../../data/riseSeed';
import { reviewSchema } from '../../lib/validation';
import { TransactionRecord } from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { LeafletMap } from './LeafletMap';

export const PropertyDetailModal: React.FC = () => {
  const {
    selectedPropertyId,
    closeProperty,
    properties,
    agents,
    reviews,
    favorites,
    toggleFavorite,
    addReview,
    openOrCreateChatWithAgent,
    paymentMethods,
    recordTransaction,
    user,
    showToast,
  } = useRise();
  const { lang, t, isRtl, selectedCountry } = usePrefs();

  const property = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

  const [imgIdx, setImgIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewSuccessModal, setReviewSuccessModal] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [periodUnits, setPeriodUnits] = useState(3);
  const [promoCode, setPromoCode] = useState('');
  const [selectedPmId, setSelectedPmId] = useState(paymentMethods[0]?.id || 'stripe-test');
  const [txBusy, setTxBusy] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<TransactionRecord | null>(null);

  if (!property) return null;

  const agent = agents.find((a) => a.id === property.agentId) || agents[0];
  const isFav = favorites.includes(property.id);
  const propReviews = reviews.filter((r) => r.propertyId === property.id);
  const countryMeta = getCountryMeta(property.country);
  const currency = property.currency || inferCurrencyFromCountry(property.country);
  const centimes =
    property.pricePeriod === 'sale'
      ? formatCentimesForCurrency(property.price, currency, lang)
      : '';

  // Optional quiet equivalent in user's selected country currency (when different)
  const viewerMeta =
    selectedCountry !== 'ALL' ? getCountryMeta(selectedCountry) : null;
  const approxInViewer =
    viewerMeta && viewerMeta.currency !== currency
      ? formatCurrencyAmount(
          convertCurrency(property.price, currency, viewerMeta.currency),
          viewerMeta.currency,
          lang
        )
      : null;

  // Service fee converted cleanly into property's native currency if base fee is DZD
  const serviceFeeLocal =
    currency === 'DZD'
      ? property.serviceFee
      : Math.round(convertCurrency(property.serviceFee, 'DZD', currency));

  const subtotal =
    property.pricePeriod === 'sale' ? property.price : property.price * periodUnits;
  const code = promoCode.trim().toUpperCase();
  const discount =
    code === 'DIYAR15' || code === '3A9ARI15' || code === 'RISE15'
      ? Math.round(subtotal * 0.15)
      : 0;
  const total = Math.max(0, subtotal - discount + serviceFeeLocal);

  const BackIcon = isRtl ? ChevronRight : ChevronLeft;
  const numFmt = (v: number) => formatCurrencyAmount(v, currency, lang);

  const handleShare = () => {
    try {
      navigator.clipboard?.writeText(window.location.href);
    } catch {
      // ignore
    }
    showToast('Diyar link copied.');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = reviewSchema.safeParse({ rating: reviewRating, comment: reviewComment });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0].message);
      return;
    }
    setReviewError(null);
    setReviewBusy(true);
    try {
      const result = await addReview(property.id, parsed.data.rating, parsed.data.comment);
      if (!result.ok) {
        setReviewError(result.error || 'Could not save review.');
        return;
      }
      setReviewComment('');
      setReviewSuccessModal(true);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Could not save review.');
    } finally {
      setReviewBusy(false);
    }
  };

  const handleConfirmPayment = async () => {
    setTxError(null);
    setTxBusy(true);
    try {
      const pm =
        selectedPmId === 'stripe-test'
          ? undefined
          : paymentMethods.find((m) => m.id === selectedPmId) || paymentMethods[0];
      const tx = await recordTransaction({
        propertyId: property.id,
        propertyTitle: property.title,
        propertyImage: property.images[0],
        ownerName: agent.fullName,
        paymentLabel: pm ? `${pm.brand} •••• ${pm.last4}` : 'CIB / Edahabia / Card (Test)',
        periodLabel:
          property.pricePeriod === 'sale'
            ? `${t.purchaseDeposit} (${currency})`
            : `${periodUnits} ${property.pricePeriod === 'night' ? t.nights : t.months} (${currency})`,
        promoCode: discount > 0 ? code : null,
        subtotal,
        discount,
        serviceFee: serviceFeeLocal,
        total,
      });
      setReceipt(tx);
    } catch (err) {
      setTxError(err instanceof Error ? err.message : 'Could not complete checkout.');
    } finally {
      setTxBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={property.title}
      className="fixed inset-0 z-50 bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-y-auto"
    >
      {/* Top Action Bar */}
      <div className="sticky top-0 z-20 bg-[var(--bg-surface)]/90 backdrop-blur-xl border-b border-[var(--border-subtle)] px-4 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setCheckoutOpen(false);
            setReceipt(null);
            closeProperty();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
        >
          <BackIcon className="w-5 h-5" aria-hidden="true" />
          <span>{t.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Share"
            onClick={handleShare}
            className="w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Save"
            aria-pressed={isFav}
            onClick={() => toggleFavorite(property.id)}
            className="w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 md:py-10 pb-24 space-y-8">
        {/* Gallery */}
        <div className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shadow-[var(--shadow-card)]">
          <SafeImage
            src={property.images[imgIdx % property.images.length]}
            alt={property.title}
            fallbackTitle={property.title}
            className="w-full h-full"
            loading="eager"
          />
          {property.images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous"
                onClick={() =>
                  setImgIdx((i) => (i - 1 + property.images.length) % property.images.length)
                }
                className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer"
              >
                <BackIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() => setImgIdx((i) => (i + 1) % property.images.length)}
                className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 backdrop-blur-sm text-white flex items-center justify-center cursor-pointer"
              >
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              <span className="absolute bottom-3 end-3 px-3 py-1 rounded-full bg-black/65 text-white text-xs font-semibold tabular-nums">
                {imgIdx + 1} / {property.images.length}
              </span>
            </>
          )}
        </div>

        {/* Title & Pricing */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-7 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-semibold text-[var(--text-muted)] mb-2 flex flex-wrap items-center gap-1.5">
              <span>{getPropertyTypeLabel(property.propertyType, lang)}</span>
              <span>·</span>
              <span>{property.listingCategory === 'sale' ? t.forSale : t.forRent}</span>
              <span>·</span>
              <span className="tabular-nums inline-flex items-center gap-1 text-[var(--text-primary)]">
                <Star className="w-3.5 h-3.5 fill-[var(--amber-fill)] text-[var(--amber-fill)]" aria-hidden="true" />
                {property.ratingAvg.toFixed(1)} ({property.reviewCount})
              </span>
            </p>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {property.title}
            </h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
              <MapPin className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>
                {countryMeta.flag} {property.address}, {getWilayaLabel(property.city, lang)},{' '}
                {getCountryLabel(property.country, lang)}
              </span>
            </p>
          </div>

          <div className="md:text-end">
            <p className="text-2xl md:text-3xl font-extrabold text-[var(--accent-text)] tabular-nums">
              {formatLocalPrice(property.price, currency, property.pricePeriod, lang)}
            </p>
            {centimes && (
              <p className="text-xs font-semibold text-[var(--text-muted)] mt-0.5 tabular-nums">
                {centimes}
              </p>
            )}
            {approxInViewer && (
              <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5 tabular-nums">
                {t.approxInCurrency} {approxInViewer}
              </p>
            )}
            <p className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
              {property.propertyType === 'land'
                ? `${property.areaSqm.toLocaleString()} m² ${t.plotLabel}`
                : `${property.bedrooms} ${t.bedsShort} · ${property.bathrooms} ${t.bathsShort} · ${property.areaSqm} m²`}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <section>
              <h2 className="text-xl font-bold mb-3">{t.overview}</h2>
              <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {expanded ? property.description : `${property.description.slice(0, 190)}...`}
              </p>
              <button
                type="button"
                onClick={() => setExpanded((e) => !e)}
                className="mt-2 text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                {expanded ? t.showLess : t.readMore}
              </button>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">{t.amenities}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm">
                {property.amenities.map((code) => {
                  const am = AMENITIES.find((a) => a.code === code);
                  return (
                    <div
                      key={code}
                      className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-xs"
                    >
                      {getAmenityLabel(code, am?.label || code, lang)}
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">{t.nearbyPlaces}</h2>
              <ul className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden text-sm">
                {property.nearby.map((n) => (
                  <li key={n.name} className="px-4 py-3 flex justify-between gap-4">
                    <span className="text-[var(--text-primary)] font-medium">{n.name}</span>
                    <span className="text-[var(--text-muted)] tabular-nums shrink-0">{n.distance}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3">{t.locationMap}</h2>
              <LeafletMap
                properties={[property]}
                selectedId={property.id}
                center={[property.lat, property.lng]}
                zoom={13}
                className="h-[250px] w-full"
              />
            </section>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-[var(--shadow-card)]">
              <h2 className="text-lg font-bold">{t.costSummary}</h2>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--text-secondary)]">{t.basePrice}</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {formatLocalPrice(property.price, currency, property.pricePeriod, lang)}
                  </dd>
                </div>
                {centimes && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">{t.centimesEquiv}</dt>
                    <dd className="font-semibold tabular-nums text-[var(--accent-text)]">
                      {centimes}
                    </dd>
                  </div>
                )}
                {approxInViewer && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">{t.approxInCurrency}</dt>
                    <dd className="font-semibold tabular-nums text-[var(--text-secondary)]">
                      {approxInViewer}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--text-secondary)]">{t.serviceFee}</dt>
                  <dd className="font-semibold tabular-nums">{numFmt(serviceFeeLocal)}</dd>
                </div>
                <div className="pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                  {t.promoHint}
                </div>
              </dl>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setTxError(null);
                  setCheckoutOpen(true);
                }}
                className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer transition-colors"
              >
                {property.listingCategory === 'sale' ? t.reserveBuy : t.bookResidence}
              </button>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-semibold text-[var(--text-muted)]">{t.listedAdvisor}</p>
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: agent.accentBg }}
                  className="w-12 h-12 rounded-full text-white text-base font-bold flex items-center justify-center shrink-0"
                >
                  {agent.initials}
                </div>
                <div>
                  <h3 className="font-bold text-[var(--text-primary)]">{agent.fullName}</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {agent.title} · {agent.ratingAvg.toFixed(2)}★
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${agent.phone.replace(/\s+/g, '')}`}
                  className="h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold text-[var(--text-primary)] flex items-center justify-center gap-2 hover:border-[var(--border-strong)]"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{t.call}</span>
                </a>
                <button
                  type="button"
                  onClick={() => openOrCreateChatWithAgent(agent.id, property.id)}
                  className="h-11 rounded-xl bg-[var(--text-primary)] text-[var(--bg-surface)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>{t.message}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Reviews */}
        <section className="pt-8 border-t border-[var(--border-subtle)] space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold">
              {t.reviews} ({propReviews.length})
            </h2>
            <span className="text-sm font-semibold tabular-nums text-[var(--text-secondary)]">
              {t.average} {property.ratingAvg.toFixed(2)} / 5
            </span>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold">{t.writeReview}</p>
              <div className="flex items-center gap-1" role="group">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star}`}
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-[var(--amber-fill)] text-[var(--amber-fill)]'
                          : 'text-[var(--border-strong)]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={t.reviewPlaceholder}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
            />
            {reviewError && <p className="text-xs text-[var(--danger)]">{reviewError}</p>}
            <button
              type="submit"
              disabled={reviewBusy}
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {reviewBusy ? t.submitting : t.submitReview}
            </button>
          </form>

          <div className="space-y-3">
            {propReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-[var(--text-primary)]">{rev.userName}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-xs font-bold text-[var(--amber)]">
                    <Star className="w-3.5 h-3.5 fill-[var(--amber-fill)] text-[var(--amber-fill)]" aria-hidden="true" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Review Success */}
      {reviewSuccessModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 max-w-sm w-full text-center space-y-4 shadow-[var(--shadow-float)]">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">{t.reviewSubmitted}</h3>
            <p className="text-sm text-[var(--text-secondary)]">{t.reviewSubmittedBody}</p>
            <button
              type="button"
              onClick={() => setReviewSuccessModal(false)}
              className="w-full h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
            >
              {t.done}
            </button>
          </div>
        </div>
      )}

      {/* Checkout */}
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/65 backdrop-blur-sm"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="animate-sheet-up rounded-t-3xl md:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 md:p-7 space-y-5 shadow-[var(--shadow-float)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-xs font-semibold text-[var(--accent-text)]">
                  {receipt ? t.receiptTitle : t.checkoutTitle}
                </p>
                <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                  {receipt ? receipt.reference : property.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] cursor-pointer text-[var(--text-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-4 text-sm">
                <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] flex items-center gap-2.5 text-[var(--accent-text)] font-medium">
                  <Check className="w-5 h-5 shrink-0" />
                  <span>{t.paymentCompleted}</span>
                </div>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">{t.residence}</dt>
                    <dd className="font-semibold">{receipt.propertyTitle}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">{t.advisor}</dt>
                    <dd className="font-semibold">{receipt.ownerName}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">{t.duration}</dt>
                    <dd className="font-semibold">{receipt.periodLabel}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-muted)]">{t.paymentMethod}</dt>
                    <dd className="font-semibold">{receipt.paymentLabel}</dd>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[var(--border-subtle)] text-base">
                    <dt className="font-bold">{t.totalPaid}</dt>
                    <dd className="text-xl font-extrabold text-[var(--accent-text)] tabular-nums">
                      {numFmt(receipt.total)}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    closeProperty();
                  }}
                  className="w-full h-12 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
                >
                  {t.returnPortfolio}
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                {property.pricePeriod !== 'sale' && (
                  <div>
                    <label htmlFor="tx-period" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                      {t.duration} ({property.pricePeriod === 'night' ? t.nights : t.months})
                    </label>
                    <input
                      id="tx-period"
                      type="number"
                      min={1}
                      max={24}
                      value={periodUnits}
                      onChange={(e) => setPeriodUnits(Math.max(1, Number(e.target.value)))}
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] tabular-nums"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="tx-pm" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.paymentMethod}
                  </label>
                  <select
                    id="tx-pm"
                    value={selectedPmId}
                    onChange={(e) => setSelectedPmId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                  >
                    {paymentMethods.map((pm) => (
                      <option key={pm.id} value={pm.id}>
                        {pm.brand} •••• {pm.last4}
                      </option>
                    ))}
                    <option value="stripe-test">CIB / Edahabia (Test)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tx-promo" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    {t.promoCode}
                  </label>
                  <input
                    id="tx-promo"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="DIYAR15"
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] uppercase"
                  />
                </div>

                <dl className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">{t.subtotal}</dt>
                    <dd className="tabular-nums font-medium">{numFmt(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[var(--accent-text)]">
                      <dt>{t.discount}</dt>
                      <dd className="tabular-nums font-semibold">-{numFmt(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">{t.serviceFee}</dt>
                    <dd className="tabular-nums font-medium">{numFmt(serviceFeeLocal)}</dd>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[var(--border-subtle)] items-baseline">
                    <dt className="font-bold">{t.totalDue}</dt>
                    <dd className="text-2xl font-extrabold text-[var(--accent-text)] tabular-nums">
                      {numFmt(total)}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-[var(--text-muted)]">
                  {user?.fullName || 'Guest'} · {agent.fullName}
                </p>

                {txError && (
                  <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                    {txError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={txBusy}
                  onClick={handleConfirmPayment}
                  className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {txBusy ? t.processing : t.confirmTestPayment}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
