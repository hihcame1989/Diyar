import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Pencil,
  Plus,
  Rocket,
  Sparkles,
  Trash2,
  Upload,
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
  convertFromDzd,
  formatCentimesForCurrency,
  formatCurrencyAmount,
  formatLocalPrice,
  getCountryMeta,
  getCurrencyDisplaySymbol,
  getPlanById,
  inferCurrencyFromCountry,
  inferPlanFromFee,
  LISTING_PLANS,
  WORLD_COUNTRIES,
} from '../../data/countries';
import { AMENITIES, RISE_IMAGES } from '../../data/riseSeed';
import { listingSchema } from '../../lib/validation';
import {
  ListingCategory,
  ListingPlanId,
  PricePeriod,
  PropertyStatus,
  PropertyType,
} from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { LeafletMap } from './LeafletMap';

export const MyListingsView: React.FC = () => {
  const { properties, user, startEditListing, deleteListing, openProperty, setRoute } = useRise();
  const { lang, t, isRtl } = usePrefs();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const uid = user?.id || '';
  const myListings = uid ? properties.filter((p) => p.ownerId === uid) : [];

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await deleteListing(id);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Could not delete listing.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <button
            type="button"
            onClick={() => setRoute('profile')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-2 cursor-pointer"
          >
            <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.backToProfile}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.myListings}</h1>
        </div>
        <button
          type="button"
          onClick={() => startEditListing(null)}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t.addListing}</span>
        </button>
      </div>

      {deleteError && (
        <p role="alert" className="text-xs font-semibold text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl p-3">
          {deleteError}
        </p>
      )}

      {myListings.length === 0 ? (
        <div className="py-20 px-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <h2 className="text-xl font-bold">{t.noListingsTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.noListingsBody}</p>
          <button
            type="button"
            onClick={() => startEditListing(null)}
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
          >
            {t.createFirstListing}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myListings.map((p) => {
            const currency = p.currency || inferCurrencyFromCountry(p.country);
            const meta = getCountryMeta(p.country);
            const plan = p.planId ? getPlanById(p.planId) : inferPlanFromFee(p.serviceFee);
            const planName =
              lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;

            return (
              <div
                key={p.id}
                className="grid grid-cols-1 sm:grid-cols-12 rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]"
              >
                <button
                  type="button"
                  onClick={() => openProperty(p.id)}
                  className="sm:col-span-4 aspect-[4/3] sm:aspect-auto cursor-pointer text-start"
                >
                  <SafeImage src={p.images[0]} alt={p.title} className="w-full h-full min-h-[150px]" />
                </button>
                <div className="sm:col-span-8 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <p className="text-xs font-semibold text-[var(--text-muted)]">
                        {meta.flag} {p.status} · {getPropertyTypeLabel(p.propertyType, lang)} ·{' '}
                        {getWilayaLabel(p.city, lang)}, {getCountryLabel(p.country, lang)}
                      </p>
                      <span className="text-[11px] font-bold text-[var(--accent-text)]">
                        {planName} · {formatCurrencyAmount(plan.priceDzd, 'DZD', lang)}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[var(--text-primary)]">{p.title}</h2>
                    <p className="text-lg font-extrabold text-[var(--accent-text)] mt-1 tabular-nums">
                      {formatLocalPrice(p.price, currency, p.pricePeriod, lang)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => startEditListing(p.id)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-subtle)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.edit}</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === p.id}
                      onClick={() => handleDelete(p.id)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--danger)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{deletingId === p.id ? t.removing : t.delete}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PRESET_GALLERY: { label: string; src: string }[] = [
  { label: 'Villa Hydra', src: RISE_IMAGES.hydraVilla },
  { label: 'Baie d’Alger', src: RISE_IMAGES.algiersHero },
  { label: 'Appart Oran', src: RISE_IMAGES.oranApartment },
  { label: 'Dubai Marina', src: RISE_IMAGES.dubaiPenthouse },
  { label: 'Paris 16e', src: RISE_IMAGES.parisApartment },
  { label: 'Terrain Béjaïa', src: RISE_IMAGES.bejaiaLand },
];

export const AddEditListingView: React.FC = () => {
  const {
    editingPropertyId,
    preferredListingPlanId,
    activePlan,
    properties,
    saveListing,
    recordTransaction,
    activatePlan,
    paymentMethods,
    agents,
    setRoute,
    showToast,
  } = useRise();
  const { lang, t, isRtl, selectedCountry } = usePrefs();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const existing = editingPropertyId
    ? properties.find((p) => p.id === editingPropertyId)
    : undefined;

  const initialCountryMeta = existing
    ? getCountryMeta(existing.country)
    : selectedCountry !== 'ALL'
    ? getCountryMeta(selectedCountry)
    : WORLD_COUNTRIES[0];

  const [title, setTitle] = useState(existing?.title || '');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    existing?.propertyType || 'apartment'
  );
  const [listingCategory, setListingCategory] = useState<ListingCategory>(
    existing?.listingCategory || 'sale'
  );
  const [price, setPrice] = useState(
    String(
      existing?.price ||
        (initialCountryMeta.currency === 'DZD'
          ? 24_000_000
          : initialCountryMeta.currency === 'MAD'
          ? 2_800_000
          : 450_000)
    )
  );
  const [pricePeriod, setPricePeriod] = useState<PricePeriod>(existing?.pricePeriod || 'sale');
  const [countryCode, setCountryCode] = useState<string>(initialCountryMeta.code);
  const [address, setAddress] = useState(existing?.address || initialCountryMeta.defaultAddress);
  const [city, setCity] = useState(existing?.city || initialCountryMeta.defaultCity);
  const [bedrooms, setBedrooms] = useState(String(existing?.bedrooms ?? 3));
  const [bathrooms, setBathrooms] = useState(String(existing?.bathrooms ?? 2));
  const [areaSqm, setAreaSqm] = useState(String(existing?.areaSqm || 120));
  const [description, setDescription] = useState(existing?.description || '');
  const [status, setStatus] = useState<PropertyStatus>(existing?.status || 'active');
  const [lat, setLat] = useState(existing?.lat ?? initialCountryMeta.center[0]);
  const [lng, setLng] = useState(existing?.lng ?? initialCountryMeta.center[1]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    existing?.amenities || ['wifi', 'terrace', 'heating']
  );
  const [images, setImages] = useState<string[]>(
    existing?.images || [RISE_IMAGES.hydraVilla, RISE_IMAGES.oranApartment]
  );
  const [selectedPlanId, setSelectedPlanId] = useState<ListingPlanId>(
    existing?.planId ||
      (existing
        ? inferPlanFromFee(existing.serviceFee).id
        : preferredListingPlanId || activePlan?.id || 'pro')
  );
  const [selectedPmId, setSelectedPmId] = useState<string>(paymentMethods[0]?.id || 'cib-test');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successModal, setSuccessModal] = useState(false);

  const countryMeta = getCountryMeta(countryCode);
  const selectedPlan = getPlanById(selectedPlanId);
  const priceNum = Number(price) || 0;
  const centimesPreview =
    pricePeriod === 'sale' && countryMeta.hasCentimes && priceNum > 0
      ? formatCentimesForCurrency(priceNum, 'DZD', lang)
      : '';

  const handleSwitchCountry = (code: string) => {
    const next = getCountryMeta(code);
    setCountryCode(next.code);
    if (!existing) {
      setCity(next.defaultCity);
      setAddress(next.defaultAddress);
      setLat(next.center[0]);
      setLng(next.center[1]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = selectedPlan.maxPhotos - images.length;
    if (remaining <= 0) {
      setError(
        lang === 'ar'
          ? `باقة ${selectedPlan.nameAr} تسمح بحد أقصى ${selectedPlan.maxPhotos} صور.`
          : lang === 'fr'
          ? `Le forfait ${selectedPlan.nameFr} autorise au maximum ${selectedPlan.maxPhotos} photos.`
          : `The ${selectedPlan.nameEn} plan allows up to ${selectedPlan.maxPhotos} photos.`
      );
      return;
    }
    setError(null);
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () =>
        setImages((prev) =>
          prev.length >= selectedPlan.maxPhotos ? prev : [...prev, String(reader.result)]
        );
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) {
      setError('Enter a valid https:// image URL.');
      return;
    }
    if (!images.includes(trimmed) && images.length >= selectedPlan.maxPhotos) {
      setError(
        lang === 'ar'
          ? `وصلت للحد الأقصى (${selectedPlan.maxPhotos} صور) لباقتك الحالية. قم بترقية الباقة لإضافة المزيد.`
          : lang === 'fr'
          ? `Limite atteinte (${selectedPlan.maxPhotos} photos) pour ce forfait. Passez à un forfait supérieur.`
          : `Photo limit reached (${selectedPlan.maxPhotos}) for this plan. Upgrade below to add more.`
      );
      return;
    }
    setError(null);
    setImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setImageUrlInput('');
  };

  const togglePresetPhoto = (src: string) => {
    setImages((prev) => {
      if (prev.includes(src)) return prev.filter((item) => item !== src);
      if (prev.length >= selectedPlan.maxPhotos) {
        showToast(
          lang === 'ar'
            ? `الحد الأقصى هو ${selectedPlan.maxPhotos} صور لهذه الباقة`
            : lang === 'fr'
            ? `Maximum ${selectedPlan.maxPhotos} photos avec ce forfait`
            : `Max ${selectedPlan.maxPhotos} photos on this plan`
        );
        return prev;
      }
      return [...prev, src];
    });
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [m] = copy.splice(idx, 1);
      copy.splice(target, 0, m);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = listingSchema.safeParse({
      title,
      propertyType,
      listingCategory,
      price,
      pricePeriod,
      address,
      city,
      country: countryMeta.nameEn,
      bedrooms,
      bathrooms,
      areaSqm,
      description,
      lat,
      lng,
      status,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const savedProp = await saveListing(
        {
          ...parsed.data,
          currency: countryMeta.currency,
          planId: selectedPlan.id,
          isFeatured: selectedPlan.featured,
          serviceFee: selectedPlan.priceDzd,
          amenities: selectedAmenities,
          images: images.length ? images.slice(0, selectedPlan.maxPhotos) : [RISE_IMAGES.hydraVilla],
          nearby: [
            { name: 'Transport / Tramway', distance: '0.5 km' },
            { name: 'Schools & Shops', distance: '0.3 km' },
          ],
        },
        editingPropertyId
      );

      // Record plan payment transaction in Firestore when publishing with a new/upgraded plan
      // (skip double-charging if the user already activated this exact plan!)
      if (!editingPropertyId) {
        const alreadyOnThisPlan = activePlan?.id === selectedPlan.id;
        const pm =
          selectedPmId === 'cib-test'
            ? undefined
            : paymentMethods.find((m) => m.id === selectedPmId) || paymentMethods[0];
        const paymentLabel = pm ? `${pm.brand} •••• ${pm.last4}` : 'CIB / Edahabia (Test)';

        if (!alreadyOnThisPlan) {
          await activatePlan(selectedPlan.id, paymentLabel, { navigateToAddListing: false });
        } else {
          try {
            const planTitle =
              lang === 'ar'
                ? selectedPlan.nameAr
                : lang === 'fr'
                ? selectedPlan.nameFr
                : selectedPlan.nameEn;
            await recordTransaction({
              propertyId: savedProp.id,
              propertyTitle: savedProp.title,
              propertyImage: savedProp.images[0],
              ownerName: agents[0]?.fullName || 'Diyar',
              paymentLabel,
              periodLabel: `${planTitle} (${selectedPlan.durationDays}d · inclus)`,
              promoCode: null,
              subtotal: 0,
              discount: 0,
              serviceFee: 0,
              total: 0,
            });
          } catch (txErr) {
            console.warn('Listing confirmation record skipped:', txErr);
          }
        }
      }

      setSuccessModal(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish listing.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full h-11 px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]';

  const planIcon = (id: ListingPlanId) => {
    if (id === 'premium') return <Crown className="w-4 h-4" aria-hidden="true" />;
    if (id === 'pro') return <Rocket className="w-4 h-4" aria-hidden="true" />;
    return <Sparkles className="w-4 h-4" aria-hidden="true" />;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <button
          type="button"
          onClick={() => setRoute('my-listings')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-2 cursor-pointer"
        >
          <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.backToMyListings}</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {editingPropertyId ? t.editListing : t.addNewListing}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 text-sm" noValidate>
        {/* Property Basics */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="lst-title" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.listingTitleLabel}
              </label>
              <input
                id="lst-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  countryMeta.code === 'MA'
                    ? 'Villa Californie Casablanca'
                    : countryMeta.code === 'FR'
                    ? 'Haussmannien 3 Pièces Paris'
                    : 'F4 Haut Standing Hydra'
                }
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="lst-country" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.countryLabel} ({getCurrencyDisplaySymbol(countryMeta.currency, lang)})
              </label>
              <select
                id="lst-country"
                value={countryCode}
                onChange={(e) => handleSwitchCountry(e.target.value)}
                className={inputCls}
              >
                {WORLD_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {getCountryLabel(c.code, lang)} — {getCurrencyDisplaySymbol(c.currency, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lst-city" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.cityLabel}
              </label>
              <input
                id="lst-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="lst-type" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.propertyType}
              </label>
              <select
                id="lst-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className={inputCls}
              >
                <option value="apartment">{t.apartments}</option>
                <option value="house">{t.houses}</option>
                <option value="villa">{t.villas}</option>
                <option value="land">{t.land}</option>
              </select>
            </div>

            <div>
              <label htmlFor="lst-cat" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.listingCategory}
              </label>
              <select
                id="lst-cat"
                value={listingCategory}
                onChange={(e) => {
                  const c = e.target.value as ListingCategory;
                  setListingCategory(c);
                  if (c === 'sale') setPricePeriod('sale');
                  else if (pricePeriod === 'sale') setPricePeriod('month');
                }}
                className={inputCls}
              >
                <option value="sale">{t.forSale}</option>
                <option value="rent">{t.forRent}</option>
              </select>
            </div>

            <div>
              <label htmlFor="lst-price" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.priceInputLabel} ({getCurrencyDisplaySymbol(countryMeta.currency, lang)})
              </label>
              <input
                id="lst-price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`${inputCls} tabular-nums font-bold`}
              />
              {centimesPreview && (
                <p className="text-[11px] font-semibold text-[var(--accent-text)] mt-1 tabular-nums">
                  {centimesPreview}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lst-status" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.statusLabel}
              </label>
              <select
                id="lst-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                className={inputCls}
              >
                <option value="active">{t.statusActive}</option>
                <option value="draft">{t.statusDraft}</option>
                <option value="sold">{t.statusSold}</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="lst-addr" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.addressLabel}
              </label>
              <input
                id="lst-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="lst-bd" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.bedrooms}
              </label>
              <input
                id="lst-bd"
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="lst-ba" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.bathrooms}
              </label>
              <input
                id="lst-ba"
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="lst-area" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                {t.areaSqm}
              </label>
              <input
                id="lst-area"
                type="number"
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="lst-desc" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              {t.descriptionLabel}
            </label>
            <textarea
              id="lst-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">{t.amenities}</p>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((am) => {
                const active = selectedAmenities.includes(am.code);
                return (
                  <button
                    key={am.code}
                    type="button"
                    onClick={() =>
                      setSelectedAmenities((prev) =>
                        active ? prev.filter((c) => c !== am.code) : [...prev, am.code]
                      )
                    }
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {getAmenityLabel(am.code, am.label, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Photos & Map Pin */}
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {t.photosLabel} ({images.length}/{selectedPlan.maxPhotos})
              </p>
              <label className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.previewLocalFile}</span>
                <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 h-10 px-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
              >
                {t.addUrl}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_GALLERY.map((preset) => {
                const selected = images.includes(preset.src);
                return (
                  <button
                    key={preset.src}
                    type="button"
                    onClick={() => togglePresetPhoto(preset.src)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((src, idx) => (
                <div
                  key={`${idx}-${src.slice(0, 16)}`}
                  className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                >
                  <img src={src} alt={`Preview ${idx + 1}`} className="aspect-[4/3] w-full object-cover" />
                  <div className="flex items-center justify-between p-1.5 text-[10px]">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, -1)}
                      className="p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[var(--danger)] font-semibold cursor-pointer"
                    >
                      {t.remove}
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, 1)}
                      className="p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold text-[var(--text-muted)]">{t.mapPinPrompt}</p>
            <LeafletMap
              properties={[]}
              center={[lat, lng]}
              zoom={countryMeta.zoom}
              pickerMode
              onPickLocation={(nLat, nLng) => {
                setLat(nLat);
                setLng(nLng);
              }}
              className="h-[270px] w-full"
            />
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              {countryMeta.flag} {getCountryLabel(countryMeta.code, lang)} · {lat}, {lng}
            </p>
          </div>
        </div>

        {/* 3 Listing Plans Section — 1,500 DA | 2,500 DA | 4,000 DA */}
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-6 shadow-[var(--shadow-card)]">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {t.plansTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.plansSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LISTING_PLANS.map((plan) => {
              const active = selectedPlanId === plan.id;
              const name =
                lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;
              const tagline =
                lang === 'ar' ? plan.taglineAr : lang === 'fr' ? plan.taglineFr : plan.taglineEn;
              const features =
                lang === 'ar' ? plan.featuresAr : lang === 'fr' ? plan.featuresFr : plan.featuresEn;
              const altPrice =
                countryMeta.currency !== 'DZD'
                  ? formatCurrencyAmount(
                      convertFromDzd(plan.priceDzd, countryMeta.code),
                      countryMeta.currency,
                      lang
                    )
                  : null;

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  aria-pressed={active}
                  className={`relative text-start rounded-2xl p-5 border-2 transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[var(--shadow-card)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          active
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {planIcon(plan.id)}
                      </span>
                      {plan.recommended && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                          {t.recommended}
                        </span>
                      )}
                      {!plan.recommended && plan.id === 'premium' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                          {t.vipBadge}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                        {name}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{tagline}</p>
                    </div>

                    <div className="pt-1">
                      <p className="text-3xl font-extrabold tracking-tight text-[var(--accent-text)] tabular-nums">
                        {formatCurrencyAmount(plan.priceDzd, 'DZD', lang)}
                      </p>
                      {altPrice && (
                        <p className="text-xs font-semibold text-[var(--text-muted)] tabular-nums mt-0.5">
                          {t.approxInCurrency} {altPrice} ({t.planNoteDzd})
                        </p>
                      )}
                      <p className="text-[11px] font-semibold text-[var(--text-muted)] mt-1 tabular-nums">
                        {plan.durationDays} {t.daysVisible} · {plan.maxPhotos} {t.upToPhotos}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                      {features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`w-full h-9 rounded-xl text-xs font-bold flex items-center justify-center ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {active ? `✓ ${t.selectedPlan}` : t.publishWithPlan}
                  </div>
                </button>
              );
            })}
          </div>

          {!editingPropertyId && (
            <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label htmlFor="lst-pm" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  {t.paymentMethod}
                </label>
                <select
                  id="lst-pm"
                  value={selectedPmId}
                  onChange={(e) => setSelectedPmId(e.target.value)}
                  className={inputCls}
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.brand} •••• {pm.last4}
                    </option>
                  ))}
                  <option value="cib-test">CIB / Edahabia (Test)</option>
                </select>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  {activePlan?.id === selectedPlan.id
                    ? t.planActiveBadge
                    : t.planPriceLabel}
                </span>
                <span className="text-xl font-extrabold text-[var(--accent-text)] tabular-nums">
                  {activePlan?.id === selectedPlan.id
                    ? `0 ${lang === 'ar' ? 'دج' : 'DA'}`
                    : formatCurrencyAmount(selectedPlan.priceDzd, 'DZD', lang)}
                </span>
              </div>
            </div>
          )}
        </section>

        {error && (
          <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full h-13 rounded-2xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-extrabold cursor-pointer disabled:opacity-60 shadow-[var(--shadow-card)] transition-colors"
        >
          {saving
            ? t.saving
            : editingPropertyId
            ? `${t.saveChanges} (${formatCurrencyAmount(selectedPlan.priceDzd, 'DZD', lang)})`
            : activePlan?.id === selectedPlan.id
            ? `${t.publishListing} · ${t.planActiveBadge}`
            : `${t.publishListing} · ${formatCurrencyAmount(selectedPlan.priceDzd, 'DZD', lang)}`}
        </button>
      </form>

      {successModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 max-w-sm w-full text-center space-y-4 shadow-[var(--shadow-float)]">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center">
              <Check className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold">{t.listingUpdatedTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {t.listingUpdatedBody} ({formatCurrencyAmount(selectedPlan.priceDzd, 'DZD', lang)})
            </p>
            <button
              type="button"
              onClick={() => {
                setSuccessModal(false);
                setRoute('my-listings');
              }}
              className="w-full h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
            >
              {t.viewMyListings}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
